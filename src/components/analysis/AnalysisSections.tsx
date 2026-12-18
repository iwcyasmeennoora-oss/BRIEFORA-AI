import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import {
  AnalysisComplexity,
  AnalysisPhase,
  BriefAnalysisData,
} from '../../types/briefAnalysis';

interface AnalysisSectionsProps {
  analysis: BriefAnalysisData;
  isEditing: boolean;
  onChange: (updated: BriefAnalysisData) => void;
  isDatabaseRecord?: boolean;
}

const inputBaseClass =
  'w-full rounded-xl border border-white/12 bg-[#070B16]/85 px-4 py-2.5 text-sm text-[#F8F3EA] placeholder:text-[#66748F] transition-colors focus:border-[#D4AF6A]/65 focus:outline-none focus:ring-1 focus:ring-[#D4AF6A]/30';

const COMPLEXITY_STYLES: Record<
  AnalysisComplexity,
  { badge: string; bars: number; hint: string }
> = {
  Low: {
    badge: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
    bars: 1,
    hint: 'Straightforward scope with minimal external dependencies.',
  },
  Medium: {
    badge: 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#EADBC2]',
    bars: 2,
    hint: 'Balanced delivery scope involving third-party booking & enquiry touchpoints.',
  },
  High: {
    badge: 'border-amber-400/45 bg-amber-500/12 text-amber-200',
    bars: 3,
    hint: 'Multi-system architecture requiring staged discovery and integration sign-off.',
  },
};

type ListFieldKey =
  | 'targetUsers'
  | 'requirements'
  | 'clarificationQuestions'
  | 'assumptions'
  | 'risks'
  | 'dependencies';

interface EditableListSectionProps {
  code: string;
  title: string;
  items: string[];
  isEditing: boolean;
  placeholder: string;
  addLabel: string;
  onUpdateItems: (next: string[]) => void;
}

const EditableListSection: React.FC<EditableListSectionProps> = ({
  code,
  title,
  items,
  isEditing,
  placeholder,
  addLabel,
  onUpdateItems,
}) => {
  const handleItemChange = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onUpdateItems(next);
  };

  const handleRemoveItem = (index: number) => {
    onUpdateItems(items.filter((_, idx) => idx !== index));
  };

  const handleAddItem = () => {
    onUpdateItems([...items, '']);
  };

  return (
    <div className="py-6 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-base font-medium text-[#F8F3EA]">
          <span className="mr-2 font-mono text-xs text-[#D4AF6A]">{code}.</span>
          {title}
        </h3>
        {isEditing && (
          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4AF6A]/40 px-3 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A] hover:bg-[#D4AF6A]/10 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{addLabel}</span>
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-2.5">
          {items.length === 0 && (
            <p className="text-xs text-[#7F8CA6]">No entries yet. Use &ldquo;{addLabel}&rdquo; to add one.</p>
          )}
          {items.map((item, index) => (
            <div key={`${code}-edit-${index}`} className="flex items-start gap-2.5">
              <input
                type="text"
                value={item}
                aria-label={`${title} item ${index + 1}`}
                placeholder={placeholder}
                onChange={(e) => handleItemChange(index, e.target.value)}
                className={`${inputBaseClass} min-h-[44px] flex-1`}
              />
              <button
                type="button"
                onClick={() => handleRemoveItem(index)}
                aria-label={`Remove ${title} item ${index + 1}`}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#94A3BD] transition-colors hover:border-rose-400/40 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-3.5 space-y-2.5">
          {items.map((item, index) => (
            <li
              key={`${code}-view-${index}`}
              className="flex items-start gap-3 text-sm leading-relaxed text-[#C6D1E4]"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]/80"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const AnalysisSections: React.FC<AnalysisSectionsProps> = ({
  analysis,
  isEditing,
  onChange,
  isDatabaseRecord = false,
}) => {
  const [riskPanelOpen, setRiskPanelOpen] = useState(true);
  const [phasesOpen, setPhasesOpen] = useState(true);

  const updateListField = (key: ListFieldKey, next: string[]) => {
    onChange({ ...analysis, [key]: next });
  };

  const updatePhase = (phaseId: string, updater: (phase: AnalysisPhase) => AnalysisPhase) => {
    onChange({
      ...analysis,
      phases: analysis.phases.map((phase) => (phase.id === phaseId ? updater(phase) : phase)),
    });
  };

  const complexityStyle = COMPLEXITY_STYLES[analysis.complexity];

  return (
    <div className="space-y-6">
      {/* Core Scope Summary Panel: A, B, C, I */}
      <section
        aria-labelledby="analysis-summary-heading"
        className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
              {isDatabaseRecord ? 'Structured AI Scope Analysis' : 'Sample / Demo AI Analysis'}
            </p>
            <h2
              id="analysis-summary-heading"
              className="font-display mt-1.5 text-xl font-medium text-[#F8F3EA]"
            >
              AI Analysis Summary
            </h2>
          </div>

          <span className="text-xs text-[#7F8CA6]">
            {isEditing
              ? isDatabaseRecord
                ? 'Edit mode active · Save Changes to persist'
                : 'Edit mode active · Changes stay in this session'
              : isDatabaseRecord
                ? 'Persisted structured scope'
                : 'Draft structured scope'}
          </span>
        </div>

        <div className="divide-y divide-white/[0.07] pt-6">
          {/* A. Brief Summary */}
          <div className="pb-6">
            <h3 className="font-display text-base font-medium text-[#F8F3EA]">
              <span className="mr-2 font-mono text-xs text-[#D4AF6A]">A.</span>
              Brief Summary
            </h3>
            {isEditing ? (
              <textarea
                rows={4}
                aria-label="Brief Summary"
                value={analysis.briefSummary}
                onChange={(e) => onChange({ ...analysis, briefSummary: e.target.value })}
                className={`${inputBaseClass} mt-3.5 resize-y leading-relaxed`}
              />
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#C6D1E4]">
                {analysis.briefSummary}
              </p>
            )}
          </div>

          {/* B. Business Goal */}
          <div className="py-6">
            <h3 className="font-display text-base font-medium text-[#F8F3EA]">
              <span className="mr-2 font-mono text-xs text-[#D4AF6A]">B.</span>
              Business Goal
            </h3>
            {isEditing ? (
              <textarea
                rows={3}
                aria-label="Business Goal"
                value={analysis.businessGoal}
                onChange={(e) => onChange({ ...analysis, businessGoal: e.target.value })}
                className={`${inputBaseClass} mt-3.5 resize-y leading-relaxed`}
              />
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#C6D1E4]">
                {analysis.businessGoal}
              </p>
            )}
          </div>

          {/* C. Target Users */}
          <EditableListSection
            code="C"
            title="Target Users"
            items={analysis.targetUsers}
            isEditing={isEditing}
            placeholder="Describe a user group..."
            addLabel="Add user group"
            onUpdateItems={(next) => updateListField('targetUsers', next)}
          />

          {/* D. Requirements */}
          <EditableListSection
            code="D"
            title="Requirements"
            items={analysis.requirements}
            isEditing={isEditing}
            placeholder="Describe a functional requirement..."
            addLabel="Add requirement"
            onUpdateItems={(next) => updateListField('requirements', next)}
          />

          {/* E. Clarification Questions */}
          <EditableListSection
            code="E"
            title="Clarification Questions"
            items={analysis.clarificationQuestions}
            isEditing={isEditing}
            placeholder="Add a clarification question for the client..."
            addLabel="Add question"
            onUpdateItems={(next) => updateListField('clarificationQuestions', next)}
          />

          {/* I. Complexity Indicator */}
          <div className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-base font-medium text-[#F8F3EA]">
                  <span className="mr-2 font-mono text-xs text-[#D4AF6A]">I.</span>
                  Complexity
                </h3>
                <p className="mt-1 text-xs text-[#8E9BB3]">{complexityStyle.hint}</p>
              </div>

              {isEditing ? (
                <div role="radiogroup" aria-label="Estimated complexity" className="flex gap-2">
                  {(['Low', 'Medium', 'High'] as AnalysisComplexity[]).map((level) => {
                    const active = analysis.complexity === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onChange({ ...analysis, complexity: level })}
                        className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
                          active
                            ? 'border-[#D4AF6A] bg-[#D4AF6A]/15 text-[#F8F3EA]'
                            : 'border-white/12 bg-[#070B16]/70 text-[#A8B4CA] hover:border-white/25'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`h-2 w-5 rounded-sm ${
                          step <= complexityStyle.bars ? 'bg-[#D4AF6A]' : 'bg-white/12'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`inline-flex items-center rounded-lg border px-3 py-1 text-xs font-medium ${complexityStyle.badge}`}
                  >
                    {analysis.complexity} Complexity
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible Alignment & Risk Panel: F, G, H */}
      <section
        aria-labelledby="alignment-panel-heading"
        className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
              {isDatabaseRecord
                ? 'Governance & Readiness'
                : 'Governance & Readiness (Sample Data)'}
            </p>
            <h2
              id="alignment-panel-heading"
              className="font-display mt-1.5 text-xl font-medium text-[#F8F3EA]"
            >
              Assumptions, Risks &amp; Dependencies
            </h2>
          </div>

          <button
            type="button"
            aria-expanded={riskPanelOpen}
            onClick={() => setRiskPanelOpen((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <span>{riskPanelOpen ? 'Collapse' : 'Expand'}</span>
            {riskPanelOpen ? (
              <ChevronUp className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            )}
          </button>
        </div>

        {riskPanelOpen && (
          <div className="mt-6 divide-y divide-white/[0.07] border-t border-white/[0.07] pt-6">
            {/* F. Assumptions */}
            <EditableListSection
              code="F"
              title="Assumptions"
              items={analysis.assumptions}
              isEditing={isEditing}
              placeholder="Enter an assumption to confirm..."
              addLabel="Add assumption"
              onUpdateItems={(next) => updateListField('assumptions', next)}
            />

            {/* G. Risks */}
            <EditableListSection
              code="G"
              title="Risks"
              items={analysis.risks}
              isEditing={isEditing}
              placeholder="Describe a technical or delivery risk..."
              addLabel="Add risk"
              onUpdateItems={(next) => updateListField('risks', next)}
            />

            {/* H. Dependencies */}
            <EditableListSection
              code="H"
              title="Dependencies"
              items={analysis.dependencies}
              isEditing={isEditing}
              placeholder="Specify an external service, API, or client dependency..."
              addLabel="Add dependency"
              onUpdateItems={(next) => updateListField('dependencies', next)}
            />
          </div>
        )}
      </section>

      {/* Collapsible Delivery Timeline: J. Suggested Development Phases */}
      <section
        aria-labelledby="phases-heading"
        className="rounded-2xl border border-[#E8D5B5]/16 bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4AF6A]">
              {isDatabaseRecord ? 'J. Delivery Roadmap' : 'J. Delivery Roadmap (Sample Data)'}
            </p>
            <h2
              id="phases-heading"
              className="font-display mt-1.5 text-xl font-medium text-[#F8F3EA]"
            >
              Suggested Development Phases
            </h2>
          </div>

          <button
            type="button"
            aria-expanded={phasesOpen}
            onClick={() => setPhasesOpen((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/12 px-4 text-xs font-medium text-[#D6DFEE] transition-colors hover:border-[#D4AF6A]/45 hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
          >
            <span>{phasesOpen ? 'Collapse' : 'Expand'}</span>
            {phasesOpen ? (
              <ChevronUp className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#D4AF6A]" aria-hidden="true" />
            )}
          </button>
        </div>

        {phasesOpen && (
          <ol className="relative mt-7 space-y-8 border-t border-white/[0.07] pt-7">
            {analysis.phases.map((phase, phaseIndex) => {
              const isLast = phaseIndex === analysis.phases.length - 1;
              return (
                <li key={phase.id} className="relative flex gap-4 sm:gap-6">
                  {/* Timeline Rail & Node */}
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/55 bg-[#0F172D] font-mono text-xs font-medium text-[#D4AF6A]">
                      {String(phaseIndex + 1).padStart(2, '0')}
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="mt-2 w-px flex-1 bg-white/[0.1]"
                      />
                    )}
                  </div>

                  {/* Phase Content */}
                  <div className="flex-1 pb-2">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3BD]">
                        {phase.phaseNumber}
                      </span>

                      {isEditing ? (
                        <input
                          type="text"
                          aria-label={`${phase.phaseNumber} name`}
                          value={phase.name}
                          onChange={(e) =>
                            updatePhase(phase.id, (curr) => ({ ...curr, name: e.target.value }))
                          }
                          className={`${inputBaseClass} mt-1 font-display text-base font-medium`}
                        />
                      ) : (
                        <h3 className="font-display text-lg font-medium text-[#F8F3EA]">
                          {phase.name}
                        </h3>
                      )}
                    </div>

                    {/* Objective */}
                    <div className="mt-3">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#7F8CA6]">
                        Objective
                      </p>
                      {isEditing ? (
                        <textarea
                          rows={2}
                          aria-label={`${phase.phaseNumber} objective`}
                          value={phase.objective}
                          onChange={(e) =>
                            updatePhase(phase.id, (curr) => ({
                              ...curr,
                              objective: e.target.value,
                            }))
                          }
                          className={`${inputBaseClass} mt-1.5 resize-y leading-relaxed`}
                        />
                      ) : (
                        <p className="mt-1 text-sm leading-relaxed text-[#C6D1E4]">
                          {phase.objective}
                        </p>
                      )}
                    </div>

                    {/* Draft Tasks */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-[#7F8CA6]">
                          Draft Tasks
                        </p>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePhase(phase.id, (curr) => ({
                                ...curr,
                                draftTasks: [...curr.draftTasks, ''],
                              }))
                            }
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4AF6A]/40 px-3 text-xs font-medium text-[#EADBC2] transition-colors hover:border-[#D4AF6A] hover:bg-[#D4AF6A]/10 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add task</span>
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2.5 space-y-2">
                          {phase.draftTasks.length === 0 && (
                            <p className="text-xs text-[#7F8CA6]">
                              No draft tasks yet. Add one above.
                            </p>
                          )}
                          {phase.draftTasks.map((task, taskIndex) => (
                            <div
                              key={`${phase.id}-task-${taskIndex}`}
                              className="flex items-center gap-2"
                            >
                              <input
                                type="text"
                                aria-label={`${phase.phaseNumber} task ${taskIndex + 1}`}
                                placeholder="Describe draft task..."
                                value={task}
                                onChange={(e) =>
                                  updatePhase(phase.id, (curr) => {
                                    const nextTasks = [...curr.draftTasks];
                                    nextTasks[taskIndex] = e.target.value;
                                    return { ...curr, draftTasks: nextTasks };
                                  })
                                }
                                className={`${inputBaseClass} min-h-[42px] flex-1`}
                              />
                              <button
                                type="button"
                                aria-label={`Remove task ${taskIndex + 1} from ${phase.phaseNumber}`}
                                onClick={() =>
                                  updatePhase(phase.id, (curr) => ({
                                    ...curr,
                                    draftTasks: curr.draftTasks.filter(
                                      (_, idx) => idx !== taskIndex
                                    ),
                                  }))
                                }
                                className="inline-flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#94A3BD] transition-colors hover:border-rose-400/40 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <ul className="mt-2.5 space-y-2">
                          {phase.draftTasks.map((task, taskIndex) => (
                            <li
                              key={`${phase.id}-view-task-${taskIndex}`}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-[#E9E2D4]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D4AF6A]"
                              />
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Dependency Notes */}
                    <div className="mt-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#7F8CA6]">
                        Dependency Notes
                      </p>
                      {isEditing ? (
                        <input
                          type="text"
                          aria-label={`${phase.phaseNumber} dependency notes`}
                          value={phase.dependencyNotes}
                          onChange={(e) =>
                            updatePhase(phase.id, (curr) => ({
                              ...curr,
                              dependencyNotes: e.target.value,
                            }))
                          }
                          className={`${inputBaseClass} mt-1.5 min-h-[42px]`}
                        />
                      ) : (
                        <p className="mt-1 text-xs leading-relaxed text-[#94A3BD]">
                          {phase.dependencyNotes}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
};
