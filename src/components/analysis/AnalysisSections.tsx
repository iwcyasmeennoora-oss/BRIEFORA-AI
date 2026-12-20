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
  'w-full rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 py-2 text-[14px] text-[#F8F9FA] placeholder:text-[#667085] transition-colors focus:border-[#D4AF6A]/55 focus:outline-none focus:ring-2 focus:ring-[#D4AF6A]/25';

const COMPLEXITY_STYLES: Record<
  AnalysisComplexity,
  { badge: string; bars: number; hint: string }
> = {
  Low: {
    badge: 'text-emerald-200',
    bars: 1,
    hint: 'Straightforward scope with minimal external dependencies.',
  },
  Medium: {
    badge: 'text-[#D4AF6A]',
    bars: 2,
    hint: 'Balanced delivery scope involving third-party booking & enquiry touchpoints.',
  },
  High: {
    badge: 'text-amber-200',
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
        <h3 className="font-editorial text-[15.5px] font-semibold text-[#F8F9FA]">
          <span className="mr-2 font-mono text-[12px] font-medium text-[#D4AF6A]">{code}.</span>
          {title}
        </h3>
        {isEditing && (
          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3 text-[12.5px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{addLabel}</span>
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="mt-3.5 space-y-2">
          {items.length === 0 && (
            <p className="text-[12.5px] text-[#8F99AA]">
              No entries yet. Use &ldquo;{addLabel}&rdquo; to add one.
            </p>
          )}
          {items.map((item, index) => (
            <div key={`${code}-edit-${index}`} className="flex items-start gap-2">
              <input
                type="text"
                value={item}
                aria-label={`${title} item ${index + 1}`}
                placeholder={placeholder}
                onChange={(e) => handleItemChange(index, e.target.value)}
                className={`${inputBaseClass} min-h-[40px] flex-1`}
              />
              <button
                type="button"
                onClick={() => handleRemoveItem(index)}
                aria-label={`Remove ${title} item ${index + 1}`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#0B1122] text-[#8F99AA] transition-colors hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li
              key={`${code}-view-${index}`}
              className="flex items-start gap-3 text-[14px] leading-relaxed text-[#CBD5E1]"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]/15"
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
      <section
        aria-labelledby="analysis-summary-heading"
        className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#94A3B8]">
              {isDatabaseRecord ? 'Structured AI Scope Analysis' : 'Sample / Demo AI Analysis'}
            </p>
            <h2
              id="analysis-summary-heading"
              className="mt-1 font-editorial text-[19px] font-semibold tracking-[-0.015em] text-[#F8F9FA]"
            >
              AI Analysis Summary
            </h2>
          </div>

          <span className="text-[12.5px] text-[#8F99AA]">
            {isEditing
              ? isDatabaseRecord
                ? 'Edit mode active · Save Changes to persist'
                : 'Edit mode active · Changes stay in this session'
              : isDatabaseRecord
                ? 'Persisted structured scope'
                : 'Draft structured scope'}
          </span>
        </div>

        <div className="divide-y divide-white/[0.08] pt-6">
          <div className="pb-6">
            <h3 className="font-editorial text-[15.5px] font-semibold text-[#F8F9FA]">
              <span className="mr-2 font-mono text-[12px] font-medium text-[#D4AF6A]">A.</span>
              Brief Summary
            </h3>
            {isEditing ? (
              <textarea
                rows={4}
                aria-label="Brief Summary"
                value={analysis.briefSummary}
                onChange={(e) => onChange({ ...analysis, briefSummary: e.target.value })}
                className={`${inputBaseClass} mt-3 resize-y leading-relaxed`}
              />
            ) : (
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#CBD5E1]">
                {analysis.briefSummary}
              </p>
            )}
          </div>

          <div className="py-6">
            <h3 className="font-editorial text-[15.5px] font-semibold text-[#F8F9FA]">
              <span className="mr-2 font-mono text-[12px] font-medium text-[#D4AF6A]">B.</span>
              Business Goal
            </h3>
            {isEditing ? (
              <textarea
                rows={3}
                aria-label="Business Goal"
                value={analysis.businessGoal}
                onChange={(e) => onChange({ ...analysis, businessGoal: e.target.value })}
                className={`${inputBaseClass} mt-3 resize-y leading-relaxed`}
              />
            ) : (
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#CBD5E1]">
                {analysis.businessGoal}
              </p>
            )}
          </div>

          <EditableListSection
            code="C"
            title="Target Users"
            items={analysis.targetUsers}
            isEditing={isEditing}
            placeholder="Describe a user group..."
            addLabel="Add user group"
            onUpdateItems={(next) => updateListField('targetUsers', next)}
          />

          <EditableListSection
            code="D"
            title="Requirements"
            items={analysis.requirements}
            isEditing={isEditing}
            placeholder="Describe a functional requirement..."
            addLabel="Add requirement"
            onUpdateItems={(next) => updateListField('requirements', next)}
          />

          <EditableListSection
            code="E"
            title="Clarification Questions"
            items={analysis.clarificationQuestions}
            isEditing={isEditing}
            placeholder="Add a clarification question for the client..."
            addLabel="Add question"
            onUpdateItems={(next) => updateListField('clarificationQuestions', next)}
          />

          <div className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-editorial text-[15.5px] font-semibold text-[#F8F9FA]">
                  <span className="mr-2 font-mono text-[12px] font-medium text-[#D4AF6A]">I.</span>
                  Complexity
                </h3>
                <p className="mt-1 text-[13px] text-[#8F99AA]">{complexityStyle.hint}</p>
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
                        className={`h-9 rounded-md border px-3.5 text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D4AF6A]/55 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                            : 'border-white/[0.14] bg-[#0B1122] text-[#CBD5E1] hover:bg-white/[0.06]'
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
                        className={`h-1.5 w-5 rounded-sm ${
                          step <= complexityStyle.bars ? 'bg-[#D4AF6A]' : 'bg-white/[0.1]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-[13.5px] font-semibold ${complexityStyle.badge}`}>
                    {analysis.complexity} Complexity
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="alignment-panel-heading"
        className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-[#94A3B8]">
              {isDatabaseRecord
                ? 'Governance & Readiness'
                : 'Governance & Readiness (Sample Data)'}
            </p>
            <h2
              id="alignment-panel-heading"
              className="mt-1 font-editorial text-[19px] font-semibold tracking-[-0.015em] text-[#F8F9FA]"
            >
              Assumptions, Risks &amp; Dependencies
            </h2>
          </div>

          <button
            type="button"
            aria-expanded={riskPanelOpen}
            onClick={() => setRiskPanelOpen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{riskPanelOpen ? 'Collapse' : 'Expand'}</span>
            {riskPanelOpen ? (
              <ChevronUp className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            )}
          </button>
        </div>

        {riskPanelOpen && (
          <div className="mt-6 divide-y divide-white/[0.08] border-t border-white/[0.08] pt-6">
            <EditableListSection
              code="F"
              title="Assumptions"
              items={analysis.assumptions}
              isEditing={isEditing}
              placeholder="Enter an assumption to confirm..."
              addLabel="Add assumption"
              onUpdateItems={(next) => updateListField('assumptions', next)}
            />

            <EditableListSection
              code="G"
              title="Risks"
              items={analysis.risks}
              isEditing={isEditing}
              placeholder="Describe a technical or delivery risk..."
              addLabel="Add risk"
              onUpdateItems={(next) => updateListField('risks', next)}
            />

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

      <section
        aria-labelledby="phases-heading"
        className="rounded-xl border border-white/[0.08] bg-[#0B1122] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-medium text-[#94A3B8]">
              {isDatabaseRecord ? 'J. Delivery Roadmap' : 'J. Delivery Roadmap (Sample Data)'}
            </p>
            <h2
              id="phases-heading"
              className="mt-1 font-editorial text-[19px] font-semibold tracking-[-0.015em] text-[#F8F9FA]"
            >
              Suggested Development Phases
            </h2>
          </div>

          <button
            type="button"
            aria-expanded={phasesOpen}
            onClick={() => setPhasesOpen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/[0.14] bg-[#0B1122] px-3.5 text-[13px] font-medium text-[#F8F9FA] transition-colors hover:bg-white/[0.06] cursor-pointer"
          >
            <span>{phasesOpen ? 'Collapse' : 'Expand'}</span>
            {phasesOpen ? (
              <ChevronUp className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            )}
          </button>
        </div>

        {phasesOpen && (
          <ol className="relative mt-7 space-y-8 border-t border-white/[0.08] pt-7">
            {analysis.phases.map((phase, phaseIndex) => {
              const isLast = phaseIndex === analysis.phases.length - 1;
              return (
                <li key={phase.id} className="relative flex gap-4 sm:gap-6">
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-[#D4AF6A]/10 font-mono text-[12px] font-medium text-[#D4AF6A] tabular-nums">
                      {String(phaseIndex + 1).padStart(2, '0')}
                    </span>
                    {!isLast && (
                      <span aria-hidden="true" className="mt-2 w-px flex-1 bg-white/[0.1]" />
                    )}
                  </div>

                  <div className="flex-1 pb-2 min-w-0">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-[11.5px] text-[#8F99AA]">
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
                          className={`${inputBaseClass} mt-1 font-editorial text-[15.5px] font-semibold`}
                        />
                      ) : (
                        <h3 className="font-editorial text-[17px] font-semibold text-[#F8F9FA]">
                          {phase.name}
                        </h3>
                      )}
                    </div>

                    <div className="mt-3">
                      <p className="text-[12px] font-medium text-[#8F99AA]">Objective</p>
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
                        <p className="mt-1 text-[14px] leading-relaxed text-[#CBD5E1]">
                          {phase.objective}
                        </p>
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[12px] font-medium text-[#8F99AA]">Draft Tasks</p>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() =>
                              updatePhase(phase.id, (curr) => ({
                                ...curr,
                                draftTasks: [...curr.draftTasks, ''],
                              }))
                            }
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-white/[0.14] bg-[#0B1122] px-2.5 text-[12px] font-medium text-[#F8F9FA] hover:bg-white/[0.06] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add task</span>
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2 space-y-2">
                          {phase.draftTasks.length === 0 && (
                            <p className="text-[12.5px] text-[#8F99AA]">
                              No draft tasks yet. Add one above.
                            </p>
                          )}
                          {phase.draftTasks.map((task, taskIndex) => (
                            <div key={`${phase.id}-task-${taskIndex}`} className="flex items-center gap-2">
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
                                className={`${inputBaseClass} min-h-[38px] flex-1`}
                              />
                              <button
                                type="button"
                                aria-label={`Remove task ${taskIndex + 1} from ${phase.phaseNumber}`}
                                onClick={() =>
                                  updatePhase(phase.id, (curr) => ({
                                    ...curr,
                                    draftTasks: curr.draftTasks.filter((_, idx) => idx !== taskIndex),
                                  }))
                                }
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#0B1122] text-[#8F99AA] hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <ul className="mt-2 space-y-1.5">
                          {phase.draftTasks.map((task, taskIndex) => (
                            <li
                              key={`${phase.id}-view-task-${taskIndex}`}
                              className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#F8F9FA]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF6A]/15"
                              />
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-[12px] font-medium text-[#8F99AA]">Dependency Notes</p>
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
                          className={`${inputBaseClass} mt-1.5 min-h-[38px]`}
                        />
                      ) : (
                        <p className="mt-1 text-[13px] leading-relaxed text-[#94A3B8]">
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
