import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  MessageCircleQuestion,
  MessageSquare,
  Send,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ClientPortalProjectDetail,
  ClientPortalProjectStatus,
} from '../../selectors/clientPortalSelectors';
import { SharedPortalFile } from '../../types/agencyWorkspace';
import { MilestoneStatusBadge } from '../agency/AgencyStatusBadges';
import { formatFileSize, validateReferenceFile } from '../../utils/briefValidation';
import { ClientPortalLayout } from './ClientPortalLayout';

interface ClientPortalProjectPageProps {
  project: ClientPortalProjectDetail | null;
  onNavigate: (path: string) => void;
  onAnswerClarification: (projectId: string, clarificationId: string, answer: string) => void;
  onAddComment: (projectId: string, text: string) => void;
  onAddFiles: (projectId: string, files: SharedPortalFile[]) => void;
  onRemoveFile: (projectId: string, fileId: string) => void;
}

const PORTAL_STATUS_STYLES: Record<ClientPortalProjectStatus, string> = {
  'On Track': 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
  'In Progress': 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#EADBC2]',
  Completed: 'border-teal-400/35 bg-teal-500/10 text-teal-200',
};

const inputCls =
  'w-full rounded-xl border border-white/12 bg-[#070B16]/85 px-4 py-3 text-sm text-[#F8F3EA] placeholder:text-[#66748F] transition-colors focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30';

export const ClientPortalProjectPage: React.FC<ClientPortalProjectPageProps> = ({
  project,
  onNavigate,
  onAnswerClarification,
  onAddComment,
  onAddFiles,
  onRemoveFile,
}) => {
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

  if (!project) {
    return (
      <ClientPortalLayout showBackToProjects onNavigate={onNavigate}>
        <section className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#D4AF6A]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-normal text-[#F8F3EA]">
            Project not found in this session
          </h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#8E9BB3]">
            This project could not be located in the current session preview. Return to your
            project list to select an active workspace.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/portal')}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Projects</span>
          </button>
        </section>
      </ClientPortalLayout>
    );
  }

  const handleClarificationSubmit = (clarificationId: string) => {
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

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Please write a message before posting.');
      return;
    }

    setIsPostingComment(true);
    setCommentError(null);
    setCommentSuccessMsg(null);

    window.setTimeout(() => {
      onAddComment(project.id, trimmed);
      setCommentText('');
      setIsPostingComment(false);
      setCommentSuccessMsg('Comment posted in the current session.');
    }, 260);
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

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

  const pendingClarifications = project.clarifications.filter((c) => c.status === 'Pending');

  return (
    <ClientPortalLayout showBackToProjects onNavigate={onNavigate}>
      <div className="space-y-8">
        {/* MODULE 2 — CLIENT PROJECT OVERVIEW */}
        <section
          aria-labelledby="portal-project-title"
          className="rounded-2xl border border-[#E8D5B5]/18 bg-[#0B1122] p-6 sm:p-9"
        >
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
                {project.projectType} · Demo Client View
              </p>
              <h1
                id="portal-project-title"
                className="font-editorial mt-2 text-3xl font-normal tracking-[-0.02em] text-[#F8F3EA] sm:text-4xl"
              >
                {project.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C6D1E4]">
                {project.objective}
              </p>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center rounded-lg border px-3 py-1.5 text-xs font-medium ${
                PORTAL_STATUS_STYLES[project.status]
              }`}
            >
              {project.status}
            </span>
          </div>

          {/* Client-Safe Key Metrics */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#7F8CA6]">Current Phase</p>
              <p className="mt-1.5 text-sm font-medium text-[#F8F3EA]">{project.currentPhase}</p>
            </div>

            <div>
              <p className="text-xs text-[#7F8CA6]">Target Completion Date</p>
              <p className="mt-1.5 font-mono text-sm text-[#EADBC2]">
                {project.targetCompletionDate}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#7F8CA6]">Overall Progress</span>
                <span className="font-mono font-medium text-[#F8F3EA]">
                  {project.overallProgress}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                  style={{ width: `${project.overallProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Latest Published Update Highlight */}
          <div className="mt-7 rounded-xl border border-white/[0.08] bg-[#070B16]/70 p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4AF6A]">
              Latest Published Update
            </p>
            {project.latestPublishedUpdate ? (
              <div className="mt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-medium text-[#F8F3EA]">
                    {project.latestPublishedUpdate.title}
                  </h2>
                  <span className="font-mono text-[11px] text-[#8E9BB3]">
                    {project.latestPublishedUpdate.publishedAt}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C6D1E4]">
                  {project.latestPublishedUpdate.message}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#8E9BB3]">
                No progress updates have been published to your portal yet.
              </p>
            )}
          </div>
        </section>

        {/* MODULE 3 — MILESTONE TRACKING (CLIENT-VISIBLE ONLY) */}
        <section
          aria-labelledby="portal-milestones-heading"
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.07] pb-4">
            <h2
              id="portal-milestones-heading"
              className="font-display text-xl font-medium text-[#F8F3EA]"
            >
              Milestone Tracking
            </h2>
            <p className="mt-1 text-xs text-[#8E9BB3]">
              Key delivery stages shared with your team
            </p>
          </div>

          {project.milestones.length === 0 ? (
            <p className="mt-5 text-sm text-[#8E9BB3]">
              No client-visible milestones are scheduled yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {project.milestones.map((ms) => (
                <li
                  key={ms.id}
                  className="rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-display text-base font-medium text-[#F8F3EA]">
                        {ms.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A8B4CA]">
                        {ms.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-[#8E9BB3]">
                        Target {ms.targetDate}
                      </span>
                      <MilestoneStatusBadge status={ms.status} />
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#7F8CA6]">Completion progress</span>
                      <span className="font-mono text-[#EADBC2]">
                        {ms.completionProgress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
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
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.07] pb-4">
            <h2
              id="portal-updates-heading"
              className="font-display text-xl font-medium text-[#F8F3EA]"
            >
              Published Project Updates
            </h2>
            <p className="mt-1 text-xs text-[#8E9BB3]">
              Progress notes published by your project manager
            </p>
          </div>

          {project.publishedUpdates.length === 0 ? (
            <p className="mt-5 rounded-xl border border-white/[0.07] bg-[#070B16]/55 p-5 text-sm text-[#8E9BB3]">
              No published updates yet. Progress updates appear here once shared by your project
              manager.
            </p>
          ) : (
            <ol className="mt-5 space-y-4">
              {project.publishedUpdates.map((upd) => (
                <li
                  key={upd.id}
                  className="rounded-xl border border-white/[0.08] bg-[#070B16]/60 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-medium text-[#F8F3EA]">
                      {upd.title}
                    </h3>
                    <span className="font-mono text-xs text-[#8E9BB3]">{upd.publishedAt}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#C6D1E4]">{upd.message}</p>
                  <p className="mt-3 text-xs text-[#D4AF6A]">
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
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <h2
                id="portal-clarifications-heading"
                className="font-display text-xl font-medium text-[#F8F3EA]"
              >
                Clarification Center
              </h2>
              <p className="mt-1 text-xs text-[#8E9BB3]">
                Questions from your delivery team needing your confirmation
              </p>
            </div>

            <span className="font-mono text-xs text-[#EADBC2]">
              {pendingClarifications.length} pending
            </span>
          </div>

          {clarificationSuccessMsg && (
            <div
              role="status"
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-100"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>{clarificationSuccessMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setClarificationSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/70 hover:text-emerald-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.clarifications.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#070B16]/55 p-5 text-sm text-[#8E9BB3]">
              <MessageCircleQuestion className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>No pending clarifications at this time.</span>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {pendingClarifications.length === 0 && (
                <p className="text-xs text-emerald-200/90">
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
                    className="rounded-xl border border-white/[0.08] bg-[#070B16]/65 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-sm font-medium leading-relaxed text-[#F8F3EA]">
                        {clr.question}
                      </p>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                          isPending
                            ? 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                            : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                        }`}
                      >
                        {clr.status}
                      </span>
                    </div>

                    <p className="mt-1.5 font-mono text-[11px] text-[#7F8CA6]">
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
                          <p role="alert" className="text-xs text-rose-300">
                            {errorMsg}
                          </p>
                        )}

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => handleClarificationSubmit(clr.id)}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F] disabled:opacity-70"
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
                      <div className="mt-4 rounded-lg border border-white/[0.07] bg-[#0B1122] p-3.5">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-200">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Your Answer</span>
                          {clr.answeredAt && (
                            <span className="font-mono font-normal text-[#7F8CA6]">
                              · {clr.answeredAt}
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-sm text-[#D6DFEE]">{clr.answer}</p>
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
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.07] pb-4">
            <h2
              id="portal-comments-heading"
              className="font-display text-xl font-medium text-[#F8F3EA]"
            >
              Project Discussion
            </h2>
            <p className="mt-1 text-xs text-[#8E9BB3]">
              Shared notes between your team and the project manager
            </p>
          </div>

          {commentSuccessMsg && (
            <div
              role="status"
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-100"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>{commentSuccessMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setCommentSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/70 hover:text-emerald-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.comments.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#070B16]/55 p-5 text-sm text-[#8E9BB3]">
              <MessageSquare className="h-4 w-4 shrink-0 text-[#D4AF6A]" aria-hidden="true" />
              <span>No messages yet. Start a conversation below.</span>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {project.comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-xl border border-white/[0.08] bg-[#070B16]/65 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#F8F3EA]">{comment.authorName}</span>
                      <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#EADBC2]">
                        {comment.authorRole}
                      </span>
                    </div>
                    <span className="font-mono text-[#7F8CA6]">{comment.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#C6D1E4]">{comment.text}</p>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handlePostComment} noValidate className="mt-6 space-y-3">
            <label
              htmlFor="portal-comment-input"
              className="block text-xs font-medium text-[#E5DEC9]"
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
              <p role="alert" className="text-xs text-rose-300">
                {commentError}
              </p>
            )}
            <button
              type="submit"
              disabled={isPostingComment}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#070B16] hover:bg-[#DFC79F] disabled:opacity-70"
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
          className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
        >
          <div className="border-b border-white/[0.07] pb-4">
            <h2
              id="portal-files-heading"
              className="font-display text-xl font-medium text-[#F8F3EA]"
            >
              Shared Files
            </h2>
            <p className="mt-1 text-xs text-[#8E9BB3]">
              Select reference files (PDF, DOCX, PNG, JPG/JPEG · up to 5 MB per file)
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            className={`mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors ${
              isDragging
                ? 'border-[#D4AF6A] bg-[#121C35]/80'
                : 'border-white/16 bg-[#070B16]/55 hover:border-[#D4AF6A]/45'
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF6A]/35 bg-[#D4AF6A]/10 text-[#D4AF6A]">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#F8F3EA]">
              Select project assets or documents
            </p>
            <p className="mt-1 text-xs text-[#8E9BB3]">
              Validated locally in your browser · Not uploaded to secure storage in this demo
            </p>

            <input
              ref={fileInputRef}
              id="portal-file-input"
              type="file"
              multiple
              accept=".pdf,.docx,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="sr-only"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#D4AF6A]/45 bg-[#0F172D] px-5 text-xs font-medium text-[#F8F3EA] hover:border-[#D4AF6A]"
            >
              Choose Files
            </button>
          </div>

          {fileError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/[0.08] px-4 py-3 text-xs leading-relaxed text-rose-200"
            >
              {fileError}
            </div>
          )}

          {fileSuccessMsg && (
            <div
              role="status"
              className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/35 bg-emerald-500/[0.08] px-4 py-3 text-xs text-emerald-100"
            >
              <span>{fileSuccessMsg}</span>
              <button
                type="button"
                onClick={() => setFileSuccessMsg(null)}
                aria-label="Dismiss notification"
                className="text-emerald-200/70 hover:text-emerald-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {project.files.length === 0 ? (
            <p className="mt-5 text-xs text-[#7F8CA6]">No files selected for this project yet.</p>
          ) : (
            <ul className="mt-5 divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#070B16]/65">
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
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#D4AF6A]">
                        {isImage ? (
                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F8F3EA]">{file.name}</p>
                        <p className="mt-0.5 text-xs text-[#8E9BB3]">
                          {file.extension} · {formatFileSize(file.size)} · Selected {file.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 shrink-0">
                      <span className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#EADBC2]">
                        {file.accessLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveFile(project.id, file.id)}
                        aria-label={`Remove ${file.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#8E9BB3] hover:bg-white/[0.05] hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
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
