import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  MessageCircleQuestion,
  MessageSquare,
  RefreshCw,
  Send,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ClientPortalFile,
  ClientPortalProjectDetail,
  ClientPortalProjectStatus,
} from '../../selectors/clientPortalSelectors';
import { isValidUuid } from '../../services/clientRequests';
import {
  createProjectFileSignedUrl,
  deleteProjectFile,
  uploadProjectFile,
} from '../../services/projectFiles';
import {
  fetchClientPortalProjectDetailFromDb,
  postClientPortalCommentToDb,
} from '../../services/projects';
import { submitClientClarificationAnswer } from '../../services/scopeApprovals';
import { SharedPortalFile } from '../../types/agencyWorkspace';
import { MilestoneStatusBadge } from '../agency/AgencyStatusBadges';
import { formatFileSize, validateReferenceFile } from '../../utils/briefValidation';
import { ClientPortalLayout } from './ClientPortalLayout';

interface ClientPortalProjectPageProps {
  routeProjectId: string;
  demoProject: ClientPortalProjectDetail | null;
  onNavigate: (path: string) => void;
  onAnswerClarification: (projectId: string, clarificationId: string, answer: string) => void;
  onAddComment: (projectId: string, text: string) => void;
  onAddFiles: (projectId: string, files: SharedPortalFile[]) => void;
  onRemoveFile: (projectId: string, fileId: string) => void;
}

const PORTAL_STATUS_STYLES: Record<ClientPortalProjectStatus, string> = {
  'On Track': 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
  'In Progress': 'border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]',
  Completed: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
};

const inputCls =
  'w-full rounded-lg border border-white/[0.14] bg-[#0B1122] px-4 py-2.5 text-sm text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25';

export const ClientPortalProjectPage: React.FC<ClientPortalProjectPageProps> = ({
  routeProjectId,
  demoProject,
  onNavigate,
  onAnswerClarification,
  onAddComment,
  onAddFiles,
  onRemoveFile,
}) => {
  const isLiveDbRoute = isValidUuid(routeProjectId);

  const [dbState, setDbState] = useState<'loading' | 'loaded' | 'not-found' | 'error'>('loading');
  const [dbProject, setDbProject] = useState<ClientPortalProjectDetail | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [answerErrors, setAnswerErrors] = useState<Record<string, string>>({});
  const [submittingClarificationId, setSubmittingClarificationId] = useState<string | null>(null);
  const [clarificationSuccessMsg, setClarificationSuccessMsg] = useState<string | null>(null);

  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [commentSuccessMsg, setCommentSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileSuccessMsg, setFileSuccessMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const [busyFileId, setBusyFileId] = useState<string | null>(null);
  const [confirmDeleteFileId, setConfirmDeleteFileId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!isLiveDbRoute) {
      return;
    }

    const load = async () => {
      setDbState('loading');
      setDbError(null);

      const res = await fetchClientPortalProjectDetailFromDb(routeProjectId);
      if (cancelled) return;

      if (res.error) {
        setDbProject(null);
        setDbError(res.error);
        setDbState('error');
        return;
      }

      if (res.notFound || !res.project) {
        setDbProject(null);
        setDbState('not-found');
        return;
      }

      setDbProject(res.project);
      setDbState('loaded');
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [isLiveDbRoute, routeProjectId, reloadNonce]);

  const project = isLiveDbRoute ? dbProject : demoProject;

  if (isLiveDbRoute && dbState === 'loading') {
    return (
      <ClientPortalLayout showBackToProjects isDemoMode={false} onNavigate={onNavigate}>
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-16 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF6A]" aria-hidden="true" />
          <p className="mt-4 font-editorial text-sm font-medium text-[#F8F9FA]">
            Loading your project portal…
          </p>
        </section>
      </ClientPortalLayout>
    );
  }

  if (isLiveDbRoute && dbState === 'error') {
    return (
      <ClientPortalLayout showBackToProjects isDemoMode={false} onNavigate={onNavigate}>
        <section className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-7">
          <div className="flex items-start gap-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-200" aria-hidden="true" />
            <div>
              <h1 className="font-editorial text-lg font-semibold text-[#F8F9FA]">
                Unable to load project
              </h1>
              <p className="mt-1.5 text-sm text-rose-200">
                {dbError ?? 'An unexpected error occurred while reading from the database.'}
              </p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </section>
      </ClientPortalLayout>
    );
  }

  if (!project) {
    return (
      <ClientPortalLayout
        showBackToProjects
        isDemoMode={!isLiveDbRoute}
        onNavigate={onNavigate}
      >
        <section className="rounded-xl border border-white/[0.08] bg-[#0B1122] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#F8F9FA]">
            {isLiveDbRoute ? 'Project not found or inaccessible' : 'Project not found in this session'}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#94A3B8]">
            {isLiveDbRoute
              ? 'This project is private and accessible only to the owning client account.'
              : 'This project could not be located in the current session preview. Return to your project list to select an active workspace.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/portal')}
            className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Projects</span>
          </button>
        </section>
      </ClientPortalLayout>
    );
  }

  const handleClarificationSubmit = async (clarificationId: string) => {
    const draft = (answerDrafts[clarificationId] ?? '').trim();
    if (!draft) {
      setAnswerErrors((prev) => ({
        ...prev,
        [clarificationId]: 'Please enter an answer before submitting.',
      }));
      return;
    }

    setSubmittingClarificationId(clarificationId);
    setClarificationSuccessMsg(null);

    if (isLiveDbRoute) {
      const res = await submitClientClarificationAnswer({
        clarificationId,
        answer: draft,
      });
      setSubmittingClarificationId(null);

      if (res.error || !res.clarification) {
        setAnswerErrors((prev) => ({
          ...prev,
          [clarificationId]: res.error ?? 'Unable to save your answer. Please try again.',
        }));
        return;
      }

      setDbProject((prev) =>
        prev
          ? {
              ...prev,
              clarifications: prev.clarifications.map((c) =>
                c.id === clarificationId
                  ? {
                      ...c,
                      status: 'Answered',
                      answer: res.clarification!.answer ?? draft,
                      answeredAt: res.clarification!.answeredAt
                        ? new Date(res.clarification!.answeredAt).toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })
                        : undefined,
                    }
                  : c
              ),
            }
          : prev
      );
      setAnswerDrafts((prev) => {
        const next = { ...prev };
        delete next[clarificationId];
        return next;
      });
      setAnswerErrors((prev) => {
        const next = { ...prev };
        delete next[clarificationId];
        return next;
      });
      setClarificationSuccessMsg('Your answer has been saved for the delivery team.');
      return;
    }

    window.setTimeout(() => {
      onAnswerClarification(project.id, clarificationId, draft);
      setAnswerDrafts((prev) => {
        const next = { ...prev };
        delete next[clarificationId];
        return next;
      });
      setAnswerErrors((prev) => {
        const next = { ...prev };
        delete next[clarificationId];
        return next;
      });
      setSubmittingClarificationId(null);
      setClarificationSuccessMsg(
        'Your answer has been recorded for this session preview.'
      );
    }, 280);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Please write a message before posting.');
      return;
    }

    setIsPostingComment(true);
    setCommentError(null);
    setCommentSuccessMsg(null);

    if (isLiveDbRoute) {
      const res = await postClientPortalCommentToDb({
        projectId: project.id,
        body: trimmed,
      });
      setIsPostingComment(false);

      if (res.error || !res.comment) {
        setCommentError(res.error ?? 'Unable to post your comment. Please try again.');
        return;
      }

      setDbProject((prev) =>
        prev
          ? {
              ...prev,
              comments: [...prev.comments, res.comment!],
            }
          : prev
      );
      setCommentText('');
      setCommentSuccessMsg('Comment saved and shared with your project team.');
      return;
    }

    window.setTimeout(() => {
      onAddComment(project.id, trimmed);
      setCommentText('');
      setIsPostingComment(false);
      setCommentSuccessMsg('Comment posted in the current session.');
    }, 260);
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    if (isLiveDbRoute) {
      setIsUploadingFiles(true);
      setFileError(null);
      setFileSuccessMsg(null);

      const uploaded: ClientPortalFile[] = [];
      const errors: string[] = [];

      for (const file of Array.from(fileList)) {
        const res = await uploadProjectFile({
          projectId: project.id,
          file,
          clientVisible: true,
          isClientCaller: true,
        });
        if (res.error || !res.file) {
          errors.push(`${file.name}: ${res.error ?? 'Upload failed.'}`);
        } else {
          uploaded.push({
            id: res.file.id,
            name: res.file.fileName,
            size: res.file.fileSizeBytes,
            extension: res.file.fileExtension,
            uploadedAt: res.file.createdAt.slice(0, 10),
            accessLabel: res.file.accessLabel,
            storagePath: res.file.storagePath,
            uploadedBy: res.file.uploadedBy,
            canDelete: true,
          });
        }
      }

      setIsUploadingFiles(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      if (uploaded.length > 0) {
        setDbProject((prev) =>
          prev ? { ...prev, files: [...uploaded, ...prev.files] } : prev
        );
        setFileSuccessMsg(
          `${uploaded.length} file${uploaded.length > 1 ? 's' : ''} uploaded securely and shared with your project team.`
        );
      }
      setFileError(errors.length > 0 ? errors.join(' ') : null);
      return;
    }

    const rejectedMessages: string[] = [];
    const accepted: SharedPortalFile[] = [];
    const today = new Date().toISOString().slice(0, 10);

    Array.from(fileList).forEach((file) => {
      const result = validateReferenceFile(file);
      if (result.valid && result.record) {
        const isDuplicate = project.files.some(
          (existing) => existing.name === result.record!.name && existing.size === result.record!.size
        );
        if (!isDuplicate) {
          accepted.push({
            id: result.record.id,
            name: result.record.name,
            size: result.record.size,
            extension: result.record.extension,
            uploadedAt: today,
            accessLabel: 'Shared with Delivery Team (Session Preview)',
          });
        }
      } else if (result.error) {
        rejectedMessages.push(result.error);
      }
    });

    if (accepted.length > 0) {
      onAddFiles(project.id, accepted);
      setFileSuccessMsg(
        `${accepted.length} file${accepted.length > 1 ? 's' : ''} validated locally and added to the session list.`
      );
    } else {
      setFileSuccessMsg(null);
    }

    setFileError(rejectedMessages.length > 0 ? rejectedMessages.join(' ') : null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadLiveFile = async (file: ClientPortalFile) => {
    if (!file.storagePath) {
      setFileError('This file does not have a valid storage path yet.');
      return;
    }
    setBusyFileId(file.id);
    setFileError(null);
    const res = await createProjectFileSignedUrl(file.storagePath, 120);
    setBusyFileId(null);

    if (res.error || !res.url) {
      setFileError(res.error ?? 'Unable to generate secure download link.');
      return;
    }

    const link = document.createElement('a');
    link.href = res.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDeleteLiveFile = async (file: ClientPortalFile) => {
    if (!file.storagePath || !file.canDelete) return;
    setConfirmDeleteFileId(null);
    setBusyFileId(file.id);
    setFileError(null);
    setFileSuccessMsg(null);

    const res = await deleteProjectFile({
      fileId: file.id,
      storagePath: file.storagePath,
      projectId: project.id,
      fileName: file.name,
      isClientCaller: true,
    });
    setBusyFileId(null);

    if (res.error) {
      setFileError(res.error);
      return;
    }

    setDbProject((prev) =>
      prev ? { ...prev, files: prev.files.filter((f) => f.id !== file.id) } : prev
    );
    setFileSuccessMsg(`Removed "${file.name}" from your shared project files.`);
  };

  const pendingClarifications = project.clarifications.filter((c) => c.status === 'Pending');

  return (
    <ClientPortalLayout showBackToProjects isDemoMode={!isLiveDbRoute} onNavigate={onNavigate}>
      <div className="space-y-6">
        {/* MODULE 2 — CLIENT PROJECT OVERVIEW */}
        <section
          aria-labelledby="portal-project-title"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D4AF6A]">
                {project.projectType} · {isLiveDbRoute ? 'Client Portal' : 'Demo Client View'}
              </p>
              <h1
                id="portal-project-title"
                className="font-editorial mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F8F9FA] sm:text-3xl"
              >
                {project.name}
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#CBD5E1]">
                {project.objective}
              </p>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center rounded-md border px-3 py-1.5 text-xs font-medium ${
                PORTAL_STATUS_STYLES[project.status]
              }`}
            >
              {project.status}
            </span>
          </div>

          {/* Client-Safe Key Metrics */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#8F99AA]">Current Phase</p>
              <p className="mt-1.5 text-sm font-medium text-[#F8F9FA]">{project.currentPhase}</p>
            </div>

            <div>
              <p className="text-xs text-[#8F99AA]">Target Completion Date</p>
              <p className="mt-1.5 font-mono text-sm text-[#D4AF6A] tabular-nums">
                {project.targetCompletionDate}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8F99AA]">Overall Progress</span>
                <span className="font-mono font-semibold text-[#F8F9FA] tabular-nums">
                  {project.overallProgress}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.1]">
                <div
                  className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                  style={{ width: `${project.overallProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Latest Published Update Highlight */}
          <div className="mt-7 rounded-lg border border-white/[0.08] bg-[#070B16] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D4AF6A]">
              Latest Published Update
            </p>
            {project.latestPublishedUpdate ? (
              <div className="mt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-editorial text-sm font-semibold text-[#F8F9FA]">
                    {project.latestPublishedUpdate.title}
                  </h2>
                  <span className="font-mono text-[11px] text-[#8F99AA] tabular-nums">
                    {project.latestPublishedUpdate.publishedAt}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                  {project.latestPublishedUpdate.message}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#8F99AA]">
                No progress updates have been published to your portal yet.
              </p>
            )}
          </div>
        </section>

        {/* MODULE 3 — MILESTONE TRACKING (CLIENT-VISIBLE ONLY) */}
        <section
          aria-labelledby="portal-milestones-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="portal-milestones-heading"
              className="font-editorial text-lg font-semibold text-[#F8F9FA]"
            >
              Milestone Tracking
            </h2>
            <p className="mt-1 text-xs text-[#8F99AA]">
              Key delivery stages shared with your team
            </p>
          </div>

          {project.milestones.length === 0 ? (
            <p className="mt-5 text-sm text-[#8F99AA]">
              No client-visible milestones are scheduled yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-3.5">
              {project.milestones.map((ms) => (
                <li
                  key={ms.id}
                  className="rounded-lg border border-white/[0.08] bg-[#070B16] p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                        {ms.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                        {ms.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                        Target {ms.targetDate}
                      </span>
                      <MilestoneStatusBadge status={ms.status} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#8F99AA]">Completion progress</span>
                      <span className="font-mono font-medium text-[#D4AF6A] tabular-nums">
                        {ms.completionProgress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                      <div
                        className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                        style={{ width: `${ms.completionProgress}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* MODULE 4 — PUBLISHED PROJECT UPDATES */}
        <section
          aria-labelledby="portal-updates-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="portal-updates-heading"
              className="font-editorial text-lg font-semibold text-[#F8F9FA]"
            >
              Published Project Updates
            </h2>
            <p className="mt-1 text-xs text-[#8F99AA]">
              Progress notes published by your project manager
            </p>
          </div>

          {project.publishedUpdates.length === 0 ? (
            <p className="mt-5 rounded-lg border border-white/[0.08] bg-[#070B16] p-5 text-sm text-[#94A3B8]">
              No published updates yet. Progress updates appear here once shared by your project
              manager.
            </p>
          ) : (
            <ol className="mt-5 space-y-3.5">
              {project.publishedUpdates.map((upd) => (
                <li
                  key={upd.id}
                  className="rounded-lg border border-white/[0.08] bg-[#070B16] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-base font-semibold text-[#F8F9FA]">
                      {upd.title}
                    </h3>
                    <span className="font-mono text-xs text-[#8F99AA] tabular-nums">{upd.publishedAt}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{upd.message}</p>
                  <p className="mt-3 text-xs font-medium text-[#D4AF6A]">
                    From {upd.managerName} · Project Manager
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* MODULE 5 — CLARIFICATION CENTER */}
        <section
          aria-labelledby="portal-clarifications-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2
                id="portal-clarifications-heading"
                className="font-editorial text-lg font-semibold text-[#F8F9FA]"
              >
                Clarification Center
              </h2>
              <p className="mt-1 text-xs text-[#8F99AA]">
                Questions from your delivery team needing your confirmation
              </p>
            </div>

            <span className="font-mono text-xs font-medium text-[#D4AF6A] tabular-nums">
              {pendingClarifications.length} pending
            </span>
          </div>

          {clarificationSuccessMsg && (
            <div
              role="status"
              className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                <span>{clarificationSuccessMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setClarificationSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/80 hover:text-emerald-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.clarifications.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-lg border border-white/[0.08] bg-[#070B16] p-5 text-sm text-[#94A3B8]">
              <MessageCircleQuestion className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>No pending clarifications at this time.</span>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {pendingClarifications.length === 0 && (
                <p className="text-xs font-medium text-emerald-200">
                  All clarification questions have been answered.
                </p>
              )}

              {project.clarifications.map((clr) => {
                const isPending = clr.status === 'Pending';
                const isSubmitting = submittingClarificationId === clr.id;
                const errorMsg = answerErrors[clr.id];

                return (
                  <article
                    key={clr.id}
                    className="rounded-lg border border-white/[0.08] bg-[#070B16] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-medium leading-relaxed text-[#F8F9FA]">
                        {clr.question}
                      </p>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                          isPending
                            ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
                            : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                        }`}
                      >
                        {clr.status}
                      </span>
                    </div>

                    <p className="mt-1.5 font-mono text-[11px] text-[#8F99AA] tabular-nums">
                      Requested {clr.askedAt}
                    </p>

                    {isPending ? (
                      <div className="mt-4 space-y-3">
                        <label htmlFor={`clr-answer-${clr.id}`} className="sr-only">
                          Answer for clarification question
                        </label>
                        <textarea
                          id={`clr-answer-${clr.id}`}
                          rows={2}
                          value={answerDrafts[clr.id] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAnswerDrafts((prev) => ({ ...prev, [clr.id]: val }));
                            if (errorMsg) {
                              setAnswerErrors((prev) => {
                                const next = { ...prev };
                                delete next[clr.id];
                                return next;
                              });
                            }
                          }}
                          placeholder="Type your response here..."
                          className={`${inputCls} resize-y`}
                        />

                        {errorMsg && (
                          <p role="alert" className="text-xs font-medium text-rose-200">
                            {errorMsg}
                          </p>
                        )}

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => handleClarificationSubmit(clr.id)}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-70 cursor-pointer"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Submit Answer</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-lg border border-white/[0.08] bg-[#0B1122] p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-200">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Your Answer</span>
                          {clr.answeredAt && (
                            <span className="font-mono font-normal text-[#8F99AA] tabular-nums">
                              · {clr.answeredAt}
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-sm text-[#F8F9FA]">{clr.answer}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* MODULE 6 — CLIENT COMMENTS */}
        <section
          aria-labelledby="portal-comments-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="portal-comments-heading"
              className="font-editorial text-lg font-semibold text-[#F8F9FA]"
            >
              Project Discussion
            </h2>
            <p className="mt-1 text-xs text-[#8F99AA]">
              Shared notes between your team and the project manager
            </p>
          </div>

          {commentSuccessMsg && (
            <div
              role="status"
              className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                <span>{commentSuccessMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setCommentSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/80 hover:text-emerald-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.comments.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-lg border border-white/[0.08] bg-[#070B16] p-5 text-sm text-[#94A3B8]">
              <MessageSquare className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>No messages yet. Start a conversation below.</span>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {project.comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-lg border border-white/[0.08] bg-[#070B16] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#F8F9FA]">{comment.authorName}</span>
                      <span className="rounded border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-2 py-0.5 text-[11px] font-medium text-[#D4AF6A]">
                        {comment.authorRole}
                      </span>
                    </div>
                    <span className="font-mono text-[#8F99AA] tabular-nums">{comment.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{comment.text}</p>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handlePostComment} noValidate className="mt-6 space-y-3">
            <label
              htmlFor="portal-comment-input"
              className="block text-xs font-medium text-[#F8F9FA]"
            >
              Add a comment
            </label>
            <textarea
              id="portal-comment-input"
              rows={3}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError(null);
              }}
              placeholder="Share feedback or ask your project lead a question..."
              className={`${inputCls} resize-y`}
            />
            {commentError && (
              <p role="alert" className="text-xs font-medium text-rose-200">
                {commentError}
              </p>
            )}
            <button
              type="submit"
              disabled={isPostingComment}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 text-xs font-medium text-[#070B16] hover:bg-[#E0BF7E] disabled:opacity-70 cursor-pointer"
            >
              {isPostingComment ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Posting...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Post Comment</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* MODULE 7 — FILE SHARING */}
        <section
          aria-labelledby="portal-files-heading"
          className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="portal-files-heading"
              className="font-editorial text-lg font-semibold text-[#F8F9FA]"
            >
              Shared Files
            </h2>
            <p className="mt-1 text-xs text-[#8F99AA]">
              Select reference files (PDF, DOCX, PNG, JPG/JPEG · up to 5 MB per file)
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!isUploadingFiles) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (!isUploadingFiles) void handleFilesSelected(e.dataTransfer.files);
            }}
            className={`mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors ${
              isDragging
                ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10'
                : 'border-white/[0.14] bg-[#070B16] hover:border-[#D4AF6A]/45'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 text-[#D4AF6A]">
              {isUploadingFiles ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <p className="mt-3 text-sm font-medium text-[#F8F9FA]">
              {isUploadingFiles
                ? 'Uploading securely to private storage…'
                : 'Upload project assets or documents'}
            </p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              {isLiveDbRoute
                ? 'Stored securely in private cloud storage · Shared directly with your delivery team'
                : 'Validated locally in your browser · Not uploaded to secure storage in this demo'}
            </p>

            <input
              ref={fileInputRef}
              id="portal-file-input"
              type="file"
              multiple
              disabled={isUploadingFiles}
              accept=".pdf,.docx,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
              onChange={(e) => void handleFilesSelected(e.target.files)}
              className="sr-only"
            />

            <button
              type="button"
              disabled={isUploadingFiles}
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-5 text-xs font-medium text-[#D4AF6A] hover:bg-[#DFE7EF] disabled:opacity-50 cursor-pointer"
            >
              {isUploadingFiles ? 'Uploading…' : 'Choose Files'}
            </button>
          </div>

          {fileError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
            >
              {fileError}
            </div>
          )}

          {fileSuccessMsg && (
            <div
              role="status"
              className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
            >
              <span>{fileSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setFileSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/80 hover:text-emerald-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.files.length === 0 ? (
            <p className="mt-5 text-xs text-[#8F99AA]">No files selected for this project yet.</p>
          ) : (
            <ul className="mt-5 divide-y divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#0B1122]">
              {project.files.map((file) => {
                const isImage =
                  file.extension === 'PNG' ||
                  file.extension === 'JPG' ||
                  file.extension === 'JPEG';
                return (
                  <li
                    key={file.id}
                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0E1529] text-[#D4AF6A]">
                        {isImage ? (
                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F8F9FA]">{file.name}</p>
                        <p className="mt-0.5 text-xs text-[#94A3B8] tabular-nums">
                          {file.extension} · {formatFileSize(file.size)} · Selected {file.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
                      <span className="rounded-md border border-white/[0.08] bg-[#0E1529] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1]">
                        {file.accessLabel}
                      </span>

                      {isLiveDbRoute && file.storagePath && (
                        <button
                          type="button"
                          disabled={busyFileId === file.id}
                          onClick={() => void handleDownloadLiveFile(file)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 px-3 text-xs font-medium text-[#D4AF6A] hover:bg-[#DFE7EF] disabled:opacity-50 cursor-pointer"
                        >
                          {busyFileId === file.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Download</span>
                        </button>
                      )}

                      {isLiveDbRoute && file.canDelete &&
                        (confirmDeleteFileId === file.id ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyFileId === file.id}
                              onClick={() => void handleDeleteLiveFile(file)}
                              className="inline-flex min-h-[34px] items-center rounded-lg bg-rose-600/90 px-2.5 text-xs font-medium text-[#F8F9FA] hover:bg-rose-600 cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteFileId(null)}
                              className="text-xs text-[#94A3B8] hover:text-[#F8F9FA] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyFileId === file.id}
                            onClick={() => setConfirmDeleteFileId(file.id)}
                            aria-label={`Delete ${file.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ))}

                      {!isLiveDbRoute && (
                        <button
                          type="button"
                          onClick={() => onRemoveFile(project.id, file.id)}
                          aria-label={`Remove ${file.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </ClientPortalLayout>
  );
};
