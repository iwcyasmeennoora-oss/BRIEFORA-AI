import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  Lock,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  createProjectFileSignedUrl,
  deleteProjectFile,
  updateProjectFileVisibility,
  uploadProjectFile,
} from '../../services/projectFiles';
import type { PersistedProjectFile } from '../../types/agencyWorkspace';
import { formatFileSize } from '../../utils/briefValidation';

interface ProjectFilesPanelProps {
  projectId: string;
  agencyId: string;
  files: PersistedProjectFile[];
  callerRole: 'agency_admin' | 'project_manager' | 'team_member' | null;
  onFilesChanged: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export const ProjectFilesPanel: React.FC<ProjectFilesPanelProps> = ({
  projectId,
  agencyId,
  files,
  callerRole,
  onFilesChanged,
}) => {
  const isManager = callerRole === 'agency_admin' || callerRole === 'project_manager';
  const isTeamMember = callerRole === 'team_member';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadClientVisible, setUploadClientVisible] = useState(isManager);
  const [uploading, setUploading] = useState(false);
  const [busyFileId, setBusyFileId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const errors: string[] = [];
    let uploadedCount = 0;

    for (const file of Array.from(fileList)) {
      const res = await uploadProjectFile({
        projectId,
        agencyId,
        file,
        clientVisible: isManager ? uploadClientVisible : false,
        isClientCaller: false,
        callerRole,
      });

      if (res.error || !res.file) {
        errors.push(`${file.name}: ${res.error ?? 'Upload failed.'}`);
      } else {
        uploadedCount += 1;
      }
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    if (uploadedCount > 0) {
      setSuccessMsg(
        `Uploaded ${uploadedCount} file${uploadedCount > 1 ? 's' : ''} to private storage (${
          isManager && uploadClientVisible ? 'client visible' : 'internal only'
        }).`
      );
      onFilesChanged();
    }

    if (errors.length > 0) {
      setErrorMsg(errors.join(' '));
    }
  };

  const handleDownload = async (file: PersistedProjectFile) => {
    setBusyFileId(file.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await createProjectFileSignedUrl(file.storagePath, 120);
    setBusyFileId(null);

    if (res.error || !res.url) {
      setErrorMsg(res.error ?? 'Unable to generate secure download link.');
      return;
    }

    const link = document.createElement('a');
    link.href = res.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleToggleVisibility = async (file: PersistedProjectFile) => {
    if (!isManager) return;
    setBusyFileId(file.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    const nextVisible = !file.clientVisible;
    const res = await updateProjectFileVisibility({
      fileId: file.id,
      projectId,
      agencyId,
      clientVisible: nextVisible,
      fileName: file.fileName,
    });

    setBusyFileId(null);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setSuccessMsg(
      `"${file.fileName}" is now ${nextVisible ? 'visible in the client portal' : 'internal team only'}.`
    );
    onFilesChanged();
  };

  const handleDelete = async (file: PersistedProjectFile) => {
    if (!isManager) return;
    setBusyFileId(file.id);
    setConfirmDeleteId(null);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await deleteProjectFile({
      fileId: file.id,
      storagePath: file.storagePath,
      projectId,
      agencyId,
      fileName: file.fileName,
      isClientCaller: false,
    });

    setBusyFileId(null);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setSuccessMsg(`Deleted "${file.fileName}" from storage and project records.`);
    onFilesChanged();
  };

  return (
    <section
      aria-labelledby="agency-project-files-heading"
      className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3
            id="agency-project-files-heading"
            className="font-editorial text-base font-semibold text-[#F8F9FA]"
          >
            Shared Project Files
          </h3>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Private Supabase Storage (project-files) · Short-lived signed URLs · PDF, DOCX, PNG,
            JPG/JPEG ≤ 5 MB
          </p>
        </div>

        <span className="font-mono text-xs font-medium text-[#94A3B8] tabular-nums">
          {files.length} {files.length === 1 ? 'file' : 'files'}
        </span>
      </div>

      {/* Upload dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!uploading) void handleFilesSelected(e.dataTransfer.files);
        }}
        className={`mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-7 text-center transition-colors ${
          isDragging
            ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10'
            : 'border-white/[0.14] bg-[#070B16] hover:border-[#D4AF6A]/55'
        }`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <p className="mt-3 text-sm font-semibold text-[#F8F9FA]">
          {uploading ? 'Uploading securely to private storage…' : 'Drop project files or browse'}
        </p>

        {isManager ? (
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0B1122] px-3 py-1.5 text-xs text-[#CBD5E1]">
            <input
              type="checkbox"
              checked={uploadClientVisible}
              disabled={uploading}
              onChange={(e) => setUploadClientVisible(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#D4AF6A]"
            />
            <span>Share with client portal upon upload</span>
          </label>
        ) : (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
            <Lock className="h-3 w-3 text-[#D4AF6A]" aria-hidden="true" />
            <span>
              {isTeamMember
                ? 'Team member uploads are locked to Internal Team Only.'
                : 'Uploads are saved as Internal Team Only.'}
            </span>
          </p>
        )}

        <input
          ref={fileInputRef}
          id="agency-project-file-input"
          type="file"
          multiple
          disabled={uploading}
          accept=".pdf,.docx,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
          onChange={(e) => void handleFilesSelected(e.target.files)}
          className="sr-only"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-lg border border-[#D4AF6A]/30 bg-[#0B1122] px-5 text-xs font-semibold text-[#D4AF6A] hover:border-[#D4AF6A]/55 disabled:opacity-50 cursor-pointer"
        >
          {uploading ? 'Uploading…' : 'Choose Files'}
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-200" aria-hidden="true" />
            <span>{errorMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            aria-label="Dismiss error"
            className="text-rose-200/75 hover:text-rose-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
        >
          <span className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{successMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            aria-label="Dismiss message"
            className="text-emerald-200/75 hover:text-emerald-200 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {files.length === 0 ? (
        <p className="mt-5 text-xs text-[#8F99AA]">No project files uploaded yet.</p>
      ) : (
        <ul className="mt-5 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#070B16]">
          {files.map((file) => {
            const isImage =
              file.fileExtension === 'PNG' ||
              file.fileExtension === 'JPG' ||
              file.fileExtension === 'JPEG';
            const isBusy = busyFileId === file.id;
            const isConfirmingDelete = confirmDeleteId === file.id;

            return (
              <li
                key={file.id}
                className="flex flex-col gap-3 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1122] text-[#D4AF6A]">
                    {isImage ? (
                      <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#F8F9FA]">{file.fileName}</p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                      {file.fileExtension} · {formatFileSize(file.fileSizeBytes)} · By{' '}
                      {file.uploaderName} · {formatDate(file.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                      file.clientVisible
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                        : 'border-white/[0.08] bg-[#0E1529] text-[#CBD5E1]'
                    }`}
                  >
                    {file.clientVisible ? (
                      <Eye className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{file.clientVisible ? 'Client Visible' : 'Internal Only'}</span>
                  </span>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDownload(file)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#0B1122] px-3 text-xs font-medium text-[#D4AF6A] hover:border-[#D4AF6A]/55 disabled:opacity-50 cursor-pointer"
                  >
                    {isBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>Open</span>
                  </button>

                  {isManager && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleVisibility(file)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/[0.14] bg-[#0B1122] px-2.5 text-xs font-medium text-[#CBD5E1] hover:border-[#D4AF6A]/55 hover:text-[#F8F9FA] disabled:opacity-50 cursor-pointer"
                    >
                      {file.clientVisible ? 'Make Internal' : 'Share w/ Client'}
                    </button>
                  )}

                  {isManager &&
                    (isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(file)}
                          className="inline-flex min-h-[34px] items-center rounded-lg bg-rose-600/90 px-2.5 text-xs font-semibold text-white hover:bg-rose-600 cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-[34px] items-center rounded-lg border border-white/[0.14] bg-[#0B1122] px-2 text-xs text-[#CBD5E1] hover:text-[#F8F9FA] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(file.id)}
                        aria-label={`Delete ${file.fileName}`}
                        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B1122] text-[#8F99AA] hover:border-rose-400/30 hover:text-rose-200 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
