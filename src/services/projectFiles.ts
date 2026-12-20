import { supabase, supabaseConfigError } from '../lib/supabase';
import type { PersistedProjectFile } from '../types/agencyWorkspace';
import {
  getAllowedMimeTypeForExtension,
  sanitizeStorageFileName,
  validateReferenceFile,
} from '../utils/briefValidation';
import { isValidUuid } from './clientRequests';

const PROJECT_FILES_BUCKET = 'project-files';

const PROJECT_FILE_COLUMNS = [
  'id',
  'project_id',
  'uploaded_by',
  'file_name',
  'file_size_bytes',
  'mime_type',
  'file_extension',
  'storage_bucket',
  'storage_path',
  'client_visible',
  'access_label',
  'created_at',
].join(', ');

interface ProjectFileRow {
  id: string;
  project_id: string;
  uploaded_by: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  file_extension: string;
  storage_bucket: string;
  storage_path: string;
  client_visible: boolean;
  access_label: string;
  created_at: string;
}

function formatStorageError(
  error: { code?: string; message?: string; statusCode?: string | number } | null | undefined,
  fallback: string
): string {
  const code = error?.code ?? '';
  const msg = error?.message?.trim() ?? '';

  if (code === '42501' || /row-level security|unauthorized|permission denied/i.test(msg)) {
    return 'Permission denied by storage/database security policies for this file action.';
  }
  if (/payload too large|exceeds/i.test(msg)) {
    return 'This file exceeds the 5 MB storage size limit.';
  }
  if (/mime|content type|not supported/i.test(msg)) {
    return 'Unsupported file format. Only PDF, DOCX, PNG, JPG, and JPEG are allowed.';
  }
  if (/already exists/i.test(msg)) {
    return 'A file with this path already exists. Please retry uploading.';
  }
  if (/bucket.*not found/i.test(msg)) {
    return 'Private storage bucket "project-files" was not found. Confirm supabase/schema.sql has been applied.';
  }
  if (/failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Unable to reach Supabase Storage. Please check your connection and try again.';
  }
  return msg || fallback;
}

function mapFileRow(row: ProjectFileRow, uploaderName = 'Workspace User'): PersistedProjectFile {
  return {
    id: row.id,
    projectId: row.project_id,
    uploadedBy: row.uploaded_by,
    uploaderName,
    fileName: row.file_name,
    fileSizeBytes: Number(row.file_size_bytes),
    mimeType: row.mime_type,
    fileExtension: row.file_extension,
    storageBucket: row.storage_bucket,
    storagePath: row.storage_path,
    clientVisible: row.client_visible,
    accessLabel: row.access_label,
    createdAt: row.created_at,
  };
}

/**
 * Securely uploads a file to the private `project-files` bucket without upsert,
 * using the RLS-required path: <project_id>/<auth.uid()>/<timestamp>-<sanitized-name>,
 * then records metadata in public.project_files.
 */
export async function uploadProjectFile(input: {
  projectId: string;
  agencyId?: string | null;
  file: File;
  clientVisible: boolean;
  isClientCaller?: boolean;
  callerRole?: 'agency_admin' | 'project_manager' | 'team_member' | null;
}): Promise<{
  file: PersistedProjectFile | null;
  error: string | null;
}> {
  if (!supabase) {
    return {
      file: null,
      error: supabaseConfigError ?? 'Supabase client is not configured.',
    };
  }

  if (!isValidUuid(input.projectId)) {
    return { file: null, error: 'Invalid project identifier.' };
  }

  const validation = validateReferenceFile(input.file);
  if (!validation.valid || !validation.record) {
    return { file: null, error: validation.error ?? 'Invalid file selected.' };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { file: null, error: 'Please sign in again to upload files.' };
    }

    // Enforce RLS visibility boundaries client-side as well:
    // - Clients always upload client_visible = true
    // - Team members can upload only client_visible = false
    // - Managers/Admins can choose true or false
    const effectiveClientVisible = input.isClientCaller
      ? true
      : input.callerRole === 'team_member'
        ? false
        : input.clientVisible;

    const extUpper = validation.record.extension.toUpperCase();
    const canonicalMime = getAllowedMimeTypeForExtension(extUpper);
    const safeFileName = sanitizeStorageFileName(input.file.name);
    const nonce = Math.random().toString(36).slice(2, 7);
    const storagePath = `${input.projectId}/${user.id}/${Date.now()}-${nonce}-${safeFileName}`;

    // 1. Upload to private bucket (never upsert: storage.objects has no UPDATE policy)
    const { error: uploadError } = await supabase.storage
      .from(PROJECT_FILES_BUCKET)
      .upload(storagePath, input.file, {
        contentType: canonicalMime,
        upsert: false,
        cacheControl: '3600',
      });

    if (uploadError) {
      return {
        file: null,
        error: formatStorageError(uploadError, 'Failed to upload file to private storage.'),
      };
    }

    const accessLabel = input.isClientCaller
      ? 'Uploaded by Client'
      : effectiveClientVisible
        ? 'Shared with Client'
        : 'Internal Team Only';

    // 2. Insert metadata row in public.project_files
    const { data: inserted, error: dbError } = await supabase
      .from('project_files')
      .insert({
        project_id: input.projectId,
        uploaded_by: user.id,
        file_name: input.file.name.slice(0, 240),
        file_size_bytes: input.file.size,
        mime_type: canonicalMime,
        file_extension: extUpper,
        storage_bucket: PROJECT_FILES_BUCKET,
        storage_path: storagePath,
        client_visible: effectiveClientVisible,
        access_label: accessLabel,
      })
      .select(PROJECT_FILE_COLUMNS)
      .single();

    if (dbError || !inserted) {
      // Attempt cleanup of uploaded storage object (succeeds for managers & uploading clients;
      // team_member has no storage DELETE policy under schema.sql).
      const { error: cleanupErr } = await supabase.storage
        .from(PROJECT_FILES_BUCKET)
        .remove([storagePath]);

      const baseMsg = formatStorageError(
        dbError,
        'File uploaded, but failed to record file metadata in database.'
      );

      if (cleanupErr && input.callerRole === 'team_member') {
        return {
          file: null,
          error: `${baseMsg} Contact a manager to remove the orphaned storage object (${safeFileName}).`,
        };
      }

      return { file: null, error: baseMsg };
    }

    // Best-effort non-blocking activity log for agency uploads
    if (!input.isClientCaller && input.agencyId && isValidUuid(input.agencyId)) {
      const canPublishActivity =
        input.callerRole === 'agency_admin' || input.callerRole === 'project_manager';
      await supabase.from('activity_logs').insert({
        agency_id: input.agencyId,
        project_id: input.projectId,
        actor_id: user.id,
        event_type: 'File uploaded',
        summary: `Uploaded "${input.file.name}" (${effectiveClientVisible ? 'client visible' : 'internal only'}).`,
        is_client_visible: canPublishActivity && effectiveClientVisible,
      });
    }

    const row = inserted as unknown as ProjectFileRow;
    return {
      file: mapFileRow(row, input.isClientCaller ? 'You' : 'You'),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      file: null,
      error: formatStorageError({ message }, 'Unexpected error while uploading file.'),
    };
  }
}

/**
 * Creates a short-lived signed URL for a private project file (never uses getPublicUrl).
 */
export async function createProjectFileSignedUrl(
  storagePath: string,
  expiresInSeconds = 120
): Promise<{ url: string | null; error: string | null }> {
  if (!supabase) {
    return {
      url: null,
      error: supabaseConfigError ?? 'Supabase client is not configured.',
    };
  }

  if (!storagePath.trim()) {
    return { url: null, error: 'Missing file storage path.' };
  }

  try {
    const ttl = Math.min(300, Math.max(30, expiresInSeconds));
    const { data, error } = await supabase.storage
      .from(PROJECT_FILES_BUCKET)
      .createSignedUrl(storagePath, ttl);

    if (error || !data?.signedUrl) {
      return {
        url: null,
        error: formatStorageError(error, 'Unable to generate secure download link.'),
      };
    }

    return { url: data.signedUrl, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      url: null,
      error: formatStorageError({ message }, 'Unable to generate secure download link.'),
    };
  }
}

/**
 * Manager-only toggle of client_visible on an existing project_files record.
 */
export async function updateProjectFileVisibility(input: {
  fileId: string;
  projectId: string;
  agencyId: string;
  clientVisible: boolean;
  fileName: string;
}): Promise<{ file: PersistedProjectFile | null; error: string | null }> {
  if (!supabase) {
    return { file: null, error: supabaseConfigError ?? 'Supabase client is not configured.' };
  }

  if (!isValidUuid(input.fileId)) {
    return { file: null, error: 'Invalid file identifier.' };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const accessLabel = input.clientVisible ? 'Shared with Client' : 'Internal Team Only';

    const { data, error } = await supabase
      .from('project_files')
      .update({
        client_visible: input.clientVisible,
        access_label: accessLabel,
      })
      .eq('id', input.fileId)
      .select(PROJECT_FILE_COLUMNS)
      .single();

    if (error || !data) {
      return {
        file: null,
        error: formatStorageError(error, 'Unable to update file visibility.'),
      };
    }

    if (user && isValidUuid(input.agencyId) && isValidUuid(input.projectId)) {
      await supabase.from('activity_logs').insert({
        agency_id: input.agencyId,
        project_id: input.projectId,
        actor_id: user.id,
        event_type: 'File visibility updated',
        summary: `"${input.fileName}" marked ${input.clientVisible ? 'client visible' : 'internal only'}.`,
        is_client_visible: false,
      });
    }

    return {
      file: mapFileRow(data as unknown as ProjectFileRow),
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return {
      file: null,
      error: formatStorageError({ message }, 'Unable to update file visibility.'),
    };
  }
}

/**
 * Deletes both the storage object and metadata record (managers or uploading client).
 * Removes storage object first while metadata row still satisfies storage DELETE RLS policy,
 * then deletes the metadata record.
 */
export async function deleteProjectFile(input: {
  fileId: string;
  storagePath: string;
  projectId: string;
  agencyId?: string | null;
  fileName: string;
  isClientCaller?: boolean;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: supabaseConfigError ?? 'Supabase client is not configured.' };
  }

  if (!isValidUuid(input.fileId)) {
    return { error: 'Invalid file identifier.' };
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: 'Please sign in again to delete files.' };
    }

    // 1. Remove from private storage FIRST so storage_project_files_delete RLS check
    // (which joins public.project_files) still finds the authorizing row.
    if (input.storagePath) {
      const { error: storageErr } = await supabase.storage
        .from(PROJECT_FILES_BUCKET)
        .remove([input.storagePath]);

      if (storageErr) {
        return {
          error: formatStorageError(storageErr, 'Unable to remove file from private storage.'),
        };
      }
    }

    // 2. Delete metadata row from public.project_files
    const { error: dbErr } = await supabase
      .from('project_files')
      .delete()
      .eq('id', input.fileId);

    if (dbErr) {
      return {
        error: formatStorageError(dbErr, 'Unable to remove file metadata record.'),
      };
    }

    if (!input.isClientCaller && input.agencyId && isValidUuid(input.agencyId)) {
      await supabase.from('activity_logs').insert({
        agency_id: input.agencyId,
        project_id: input.projectId,
        actor_id: user.id,
        event_type: 'File deleted',
        summary: `Removed file "${input.fileName}".`,
        is_client_visible: false,
      });
    }

    return { error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : undefined;
    return { error: formatStorageError({ message }, 'Unable to delete file.') };
  }
}
