import { useCallback, useMemo, useState } from 'react';
import {
  AgencyActivityEvent,
  AgencyProjectRecord,
  AgencyRequestRecord,
  ProjectClarification,
  ProjectComment,
  ProjectHealth,
  ProjectMilestone,
  ProjectUpdate,
  SharedPortalFile,
  TaskColumnStatus,
  TaskPriority,
} from '../types/agencyWorkspace';
import { BriefAnalysisData } from '../types/briefAnalysis';
import { SubmittedBriefRecord } from '../types/briefWizard';
import {
  SAMPLE_ACTIVITY_TIMELINE,
  SAMPLE_AGENCY_PROJECTS,
  SAMPLE_AGENCY_REQUESTS,
  SAMPLE_TEAM_MEMBERS,
  buildProjectFromRequest,
  formatCurrentTimestamp,
} from '../data/sampleAgencyData';
import {
  SAMPLE_AI_ANALYSIS,
  cloneBriefAnalysisData,
  createOverviewFromSubmittedBrief,
} from '../data/sampleBriefAnalysis';

export function useAgencyWorkspaceState() {
  const [requests, setRequests] = useState<AgencyRequestRecord[]>(SAMPLE_AGENCY_REQUESTS);
  const [projects, setProjects] = useState<AgencyProjectRecord[]>(SAMPLE_AGENCY_PROJECTS);
  const [activities, setActivities] = useState<AgencyActivityEvent[]>(SAMPLE_ACTIVITY_TIMELINE);

  const openRequestsCount = useMemo(
    () =>
      requests.filter((r) => r.status !== 'Rejected' && r.status !== 'Converted').length,
    [requests]
  );

  const appendActivity = useCallback(
    (event: Omit<AgencyActivityEvent, 'id' | 'timestamp' | 'isSample'>) => {
      const nextEvent: AgencyActivityEvent = {
        ...event,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatCurrentTimestamp(),
        isSample: false,
      };
      setActivities((prev) => [nextEvent, ...prev]);
    },
    []
  );

  const registerSubmittedBrief = useCallback(
    (record: SubmittedBriefRecord) => {
      const overview = createOverviewFromSubmittedBrief(record);
      const newRequest: AgencyRequestRecord = {
        id: record.reference,
        reference: record.reference,
        clientName: overview.businessName,
        projectTitle: overview.whatToBuild.slice(0, 72) || `${overview.projectTypeLabel} Brief`,
        projectType: overview.projectTypeLabel,
        submittedDate: record.submittedAt.slice(0, 10),
        status: 'New',
        assignedReviewer: SAMPLE_TEAM_MEMBERS[0].name,
        brief: overview,
        analysis: cloneBriefAnalysisData(SAMPLE_AI_ANALYSIS),
        internalNotes: [],
      };
      setRequests((prev) => [newRequest, ...prev]);
      appendActivity({
        requestId: record.reference,
        type: 'Request submitted',
        summary: `${overview.businessName} submitted client brief ${record.reference} (${overview.projectTypeLabel}).`,
        actor: 'Client Intake (Session)',
      });
    },
    [appendActivity]
  );

  const saveRequestAnalysis = useCallback(
    (requestId: string, analysis: BriefAnalysisData) => {
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, analysis } : req))
      );
    },
    []
  );

  const requestClarification = useCallback(
    (requestId: string, question: string) => {
      let linkedProjectId: string | undefined;
      setRequests((prev) =>
        prev.map((req) => {
          if (req.id !== requestId) return req;
          linkedProjectId = req.convertedProjectId;
          return {
            ...req,
            status: 'Needs Clarification',
            analysis: {
              ...req.analysis,
              clarificationQuestions: [...req.analysis.clarificationQuestions, question],
            },
          };
        })
      );
      if (linkedProjectId) {
        const newClarification: ProjectClarification = {
          id: `clr-${Date.now()}`,
          question,
          askedBy: 'Agency Reviewer',
          askedAt: formatCurrentTimestamp(),
          status: 'Pending',
        };
        setProjects((prev) =>
          prev.map((proj) =>
            proj.id === linkedProjectId
              ? { ...proj, clarifications: [newClarification, ...proj.clarifications] }
              : proj
          )
        );
      }
      appendActivity({
        requestId,
        projectId: linkedProjectId,
        type: 'Clarification requested',
        summary: `Clarification question added for ${requestId}: "${question}"`,
        actor: 'Agency Reviewer (Session)',
      });
    },
    [appendActivity]
  );

  const addInternalNote = useCallback(
    (requestId: string, noteText: string) => {
      const note = {
        id: `note-${Date.now()}`,
        author: 'Elena Vance',
        createdAt: formatCurrentTimestamp(),
        content: noteText,
      };
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? { ...req, internalNotes: [note, ...req.internalNotes] }
            : req
        )
      );
      appendActivity({
        requestId,
        type: 'Internal note added',
        summary: `Internal reviewer note added to ${requestId}.`,
        actor: 'Elena Vance',
      });
    },
    [appendActivity]
  );

  const approveRequestScope = useCallback(
    (requestId: string) => {
      setRequests((prev) =>
        prev.map((req) => (req.id === requestId ? { ...req, status: 'Approved' } : req))
      );
      appendActivity({
        requestId,
        type: 'Scope approved',
        summary: `Scope approved (demo session) for request ${requestId}.`,
        actor: 'Elena Vance',
      });
    },
    [appendActivity]
  );

  const rejectRequest = useCallback(
    (requestId: string, reason: string) => {
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? { ...req, status: 'Rejected', rejectionReason: reason }
            : req
        )
      );
      appendActivity({
        requestId,
        type: 'Request rejected',
        summary: `Request ${requestId} declined (demo session): ${reason}`,
        actor: 'Elena Vance',
      });
    },
    [appendActivity]
  );

  const convertRequestToProject = useCallback(
    (requestId: string): string | undefined => {
      const targetReq = requests.find((r) => r.id === requestId);
      if (!targetReq) return undefined;
      if (targetReq.convertedProjectId) return targetReq.convertedProjectId;

      const createdProject = buildProjectFromRequest(targetReq, projects.length);

      setProjects((prev) => [createdProject, ...prev]);
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId
            ? { ...req, status: 'Converted', convertedProjectId: createdProject.id }
            : req
        )
      );

      appendActivity({
        requestId,
        projectId: createdProject.id,
        type: 'Project created',
        summary: `Converted ${requestId} (${targetReq.clientName}) into active project ${createdProject.id}.`,
        actor: 'Elena Vance',
      });

      return createdProject.id;
    },
    [requests, projects.length, appendActivity]
  );

  const updateProjectMeta = useCallback(
    (
      projectId: string,
      updates: { health?: ProjectHealth; latestUpdate?: string; currentPhase?: string }
    ) => {
      setProjects((prev) =>
        prev.map((proj) => (proj.id === projectId ? { ...proj, ...updates } : proj))
      );
      appendActivity({
        projectId,
        type: 'Milestone updated',
        summary: updates.health
          ? `Project ${projectId} health status set to ${updates.health}.`
          : `Project ${projectId} latest update refreshed.`,
        actor: 'Agency Lead (Session)',
      });
    },
    [appendActivity]
  );

  const saveProjectMilestone = useCallback(
    (projectId: string, payload: Omit<ProjectMilestone, 'id'>, existingId?: string) => {
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          if (existingId) {
            return {
              ...proj,
              milestones: proj.milestones.map((ms) =>
                ms.id === existingId ? { ...ms, ...payload } : ms
              ),
            };
          }
          const created: ProjectMilestone = {
            ...payload,
            id: `ms-${Date.now()}`,
          };
          return {
            ...proj,
            milestones: [...proj.milestones, created],
          };
        })
      );

      appendActivity({
        projectId,
        type: 'Milestone updated',
        summary: existingId
          ? `Milestone "${payload.title}" updated (${payload.status}).`
          : `New milestone "${payload.title}" added (target ${payload.targetDate}).`,
        actor: 'Agency Lead (Session)',
      });
    },
    [appendActivity]
  );

  const toggleMilestoneVisibility = useCallback(
    (projectId: string, milestoneId: string) => {
      let toggledLabel = '';
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          return {
            ...proj,
            milestones: proj.milestones.map((ms) => {
              if (ms.id !== milestoneId) return ms;
              const nextVis = !ms.clientVisible;
              toggledLabel = `"${ms.title}" set to ${
                nextVis ? 'Client Visible' : 'Internal Only'
              }`;
              return { ...ms, clientVisible: nextVis };
            }),
          };
        })
      );
      if (toggledLabel) {
        appendActivity({
          projectId,
          type: 'Milestone updated',
          summary: `Milestone ${toggledLabel}.`,
          actor: 'Agency Lead (Session)',
        });
      }
    },
    [appendActivity]
  );

  const saveProjectTask = useCallback(
    (
      projectId: string,
      payload: {
        title: string;
        description: string;
        assigneeId: string;
        priority: TaskPriority;
        dueDate: string;
        status: TaskColumnStatus;
        milestoneId?: string;
      },
      existingTaskId?: string
    ) => {
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          if (existingTaskId) {
            return {
              ...proj,
              tasks: proj.tasks.map((task) =>
                task.id === existingTaskId ? { ...task, ...payload } : task
              ),
            };
          }
          return {
            ...proj,
            tasks: [
              ...proj.tasks,
              {
                ...payload,
                id: `tsk-${Date.now()}`,
                projectId,
                comments: [],
              },
            ],
          };
        })
      );

      appendActivity({
        projectId,
        type: existingTaskId ? 'Task status changed' : 'Task created',
        summary: existingTaskId
          ? `Task "${payload.title}" updated (${payload.status} · ${payload.priority}).`
          : `New task "${payload.title}" created in ${payload.status}.`,
        actor: 'Agency Team (Session)',
      });
    },
    [appendActivity]
  );

  const updateTaskStatus = useCallback(
    (projectId: string, taskId: string, nextStatus: TaskColumnStatus) => {
      let taskTitle = taskId;
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          return {
            ...proj,
            tasks: proj.tasks.map((t) => {
              if (t.id !== taskId) return t;
              taskTitle = t.title;
              return { ...t, status: nextStatus };
            }),
          };
        })
      );
      appendActivity({
        projectId,
        type: 'Task status changed',
        summary: `Task "${taskTitle}" moved to ${nextStatus}.`,
        actor: 'Agency Team (Session)',
      });
    },
    [appendActivity]
  );

  const updateTaskPriority = useCallback(
    (projectId: string, taskId: string, nextPriority: TaskPriority) => {
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                tasks: proj.tasks.map((t) =>
                  t.id === taskId ? { ...t, priority: nextPriority } : t
                ),
              }
            : proj
        )
      );
    },
    []
  );

  const addTaskComment = useCallback(
    (projectId: string, taskId: string, commentText: string) => {
      const comment = {
        id: `cmt-${Date.now()}`,
        author: 'Elena Vance',
        createdAt: formatCurrentTimestamp(),
        text: commentText,
      };
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                tasks: proj.tasks.map((t) =>
                  t.id === taskId ? { ...t, comments: [...t.comments, comment] } : t
                ),
              }
            : proj
        )
      );
    },
    []
  );

  const publishProjectUpdate = useCallback(
    (projectId: string, title: string, message: string, isPublished: boolean) => {
      const nextUpdate: ProjectUpdate = {
        id: `upd-${Date.now()}`,
        title: title.trim(),
        message: message.trim(),
        authorName: 'Elena Vance',
        publishedAt: formatCurrentTimestamp(),
        isPublished,
      };
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                updates: [nextUpdate, ...proj.updates],
                latestUpdate: isPublished ? message.trim() : proj.latestUpdate,
              }
            : proj
        )
      );
      if (isPublished) {
        appendActivity({
          projectId,
          type: 'Update published',
          summary: `Published client update "${title.trim()}" on ${projectId}.`,
          actor: 'Elena Vance',
        });
      }
    },
    [appendActivity]
  );

  const toggleProjectUpdatePublished = useCallback(
    (projectId: string, updateId: string) => {
      let publishedTitle = '';
      let nowPublished = false;
      setProjects((prev) =>
        prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          return {
            ...proj,
            updates: proj.updates.map((upd) => {
              if (upd.id !== updateId) return upd;
              nowPublished = !upd.isPublished;
              publishedTitle = upd.title;
              return { ...upd, isPublished: nowPublished };
            }),
          };
        })
      );
      if (publishedTitle && nowPublished) {
        appendActivity({
          projectId,
          type: 'Update published',
          summary: `Published client update "${publishedTitle}" on ${projectId}.`,
          actor: 'Elena Vance',
        });
      }
    },
    [appendActivity]
  );

  const answerProjectClarification = useCallback(
    (projectId: string, clarificationId: string, answer: string) => {
      const trimmed = answer.trim();
      const answeredAt = formatCurrentTimestamp();
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                clarifications: proj.clarifications.map((clr) =>
                  clr.id === clarificationId
                    ? { ...clr, status: 'Answered', answer: trimmed, answeredAt }
                    : clr
                ),
              }
            : proj
        )
      );
      appendActivity({
        projectId,
        type: 'Clarification answered',
        summary: `Client answered clarification on ${projectId} (session demo).`,
        actor: 'Client Portal (Demo)',
      });
    },
    [appendActivity]
  );

  const addClientPortalComment = useCallback(
    (projectId: string, text: string) => {
      const comment: ProjectComment = {
        id: `pcm-${Date.now()}`,
        authorName: 'Client Representative (Demo)',
        authorRole: 'Client',
        createdAt: formatCurrentTimestamp(),
        text: text.trim(),
        isClientVisible: true,
      };
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? { ...proj, portalComments: [...proj.portalComments, comment] }
            : proj
        )
      );
    },
    []
  );

  const addClientPortalFiles = useCallback(
    (projectId: string, files: SharedPortalFile[]) => {
      if (files.length === 0) return;
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? { ...proj, sharedFiles: [...files, ...proj.sharedFiles] }
            : proj
        )
      );
    },
    []
  );

  const removeClientPortalFile = useCallback((projectId: string, fileId: string) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              sharedFiles: proj.sharedFiles.filter((file) => file.id !== fileId),
            }
          : proj
      )
    );
  }, []);

  return {
    requests,
    projects,
    activities,
    teamMembers: SAMPLE_TEAM_MEMBERS,
    openRequestsCount,
    registerSubmittedBrief,
    saveRequestAnalysis,
    requestClarification,
    addInternalNote,
    approveRequestScope,
    rejectRequest,
    convertRequestToProject,
    updateProjectMeta,
    saveProjectMilestone,
    toggleMilestoneVisibility,
    saveProjectTask,
    updateTaskStatus,
    updateTaskPriority,
    addTaskComment,
    publishProjectUpdate,
    toggleProjectUpdatePublished,
    answerProjectClarification,
    addClientPortalComment,
    addClientPortalFiles,
    removeClientPortalFile,
  };
}
