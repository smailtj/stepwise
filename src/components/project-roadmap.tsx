// src/components/project-roadmap.tsx - UPDATED WITH AI PLAN INTEGRATION
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { toast } from "sonner";
import { useMemo, useState } from "react";
import type { ScheduledPlan, PlanStep } from "../types/action-plan";
import { 
  ChevronDown, ChevronUp, Clock, Target, CheckCircle2, 
  BookOpen, Code, Zap, Lightbulb, Calendar, Play, Check
} from "lucide-react";

interface ProjectRoadmapProps {
  onImplementPlan: () => void;
  onBack: () => void;
  onEditPlan?: () => void;
  onExport?: () => void;
  onStartStep?: (stepIndex: number) => void;
  onMarkStepDone?: (stepIndex: number) => void;
  onSkipStep?: (stepIndex: number) => void;
  onOpenStepSelection?: () => void;
  stepStatuses?: Array<'completed' | 'skipped' | 'postponed' | 'not-started'>;
  project?: {
    id: string;
    title: string;
    subtitle?: string;
    description?: string;
    plan?: ScheduledPlan;
    tasks?: Array<{
      stepStatuses: Array<'completed' | 'skipped' | 'postponed' | 'not-started'>;
    }>;
  };
}

// Helper to format minutes
function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

// Helper to get step icon based on title
function getStepIcon(step: PlanStep) {
  const titleLower = step.title.toLowerCase();
  if (titleLower.includes('research') || titleLower.includes('source') || titleLower.includes('gather')) {
    return <BookOpen className="w-4 h-4" />;
  }
  if (titleLower.includes('plan') || titleLower.includes('scope') || titleLower.includes('define') || titleLower.includes('outline')) {
    return <Target className="w-4 h-4" />;
  }
  if (titleLower.includes('write') || titleLower.includes('draft') || titleLower.includes('build') || titleLower.includes('implement')) {
    return <Zap className="w-4 h-4" />;
  }
  if (titleLower.includes('review') || titleLower.includes('edit') || titleLower.includes('revise') || titleLower.includes('test')) {
    return <CheckCircle2 className="w-4 h-4" />;
  }
  if (titleLower.includes('setup') || titleLower.includes('prepare') || titleLower.includes('configure')) {
    return <Lightbulb className="w-4 h-4" />;
  }
  return <Target className="w-4 h-4" />;
}

// Helper to get difficulty badge style
function getDifficultyStyle(difficulty: PlanStep["difficulty"]) {
  switch (difficulty) {
    case "easy": return "bg-emerald-100 text-emerald-700";
    case "medium": return "bg-amber-100 text-amber-700";
    case "hard": return "bg-rose-100 text-rose-700";
  }
}

// Helper to get step color
function getStepColor(index: number) {
  const colors = [
    "from-blue-500 to-blue-600",
    "from-purple-500 to-purple-600",
    "from-orange-500 to-orange-600",
    "from-green-500 to-green-600",
    "from-pink-500 to-pink-600",
    "from-indigo-500 to-indigo-600",
    "from-teal-500 to-teal-600",
    "from-red-500 to-red-600",
  ];
  return colors[index % colors.length];
}

export function ProjectRoadmap({ onImplementPlan, onBack, onEditPlan, onExport, onStartStep, onMarkStepDone, onSkipStep, onOpenStepSelection, stepStatuses = [], project }: ProjectRoadmapProps) {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  
  // Get the plan from the project
  const plan = project?.plan;
  
  // Calculate project progress based on step statuses
  const projectProgress = useMemo(() => {
    if (!plan || plan.steps.length === 0) return 0;
    const completedCount = stepStatuses.filter(s => s === 'completed').length;
    return Math.round((completedCount / plan.steps.length) * 100);
  }, [plan, stepStatuses]);

  // Toggle step expansion
  const toggleStep = (stepId: string) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  const handleExport = () => {
    const title = project?.title ?? "project-roadmap";
    
    // Build steps HTML from the plan
    let stepsHtml = "";
    if (plan?.steps) {
      stepsHtml = plan.steps.map((step, idx) => {
        const substepsHtml = step.substeps.map(sub => 
          `<li>${sub.detail} (${formatMinutes(sub.estimatedMinutes)})</li>`
        ).join("");
        return `<li><strong>${step.title}</strong> - ${formatMinutes(step.estimatedMinutes)}<ul>${substepsHtml}</ul></li>`;
      }).join("");
    }
    
    const body = `<!doctype html><html><head><meta charset="utf-8" /><title>${title} - Roadmap</title><meta name="viewport" content="width=device-width,initial-scale=1" /><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;max-width:800px;margin:0 auto;}h1{color:#1e293b;}h2{color:#334155;margin-top:24px;}p{color:#64748b;}ul{margin:8px 0;}li{margin:4px 0;}</style></head><body><h1>${title}</h1><p>${plan?.goal ?? project?.description ?? ""}</p><h2>Action Plan</h2><p>Total time: ${plan ? formatMinutes(plan.totalEstimatedMinutes) : "N/A"}</p><ol>${stepsHtml}</ol></body></html>`;

    try {
      console.log("project-roadmap: handleExport invoked");
      console.log("project-roadmap: onExport present?", typeof onExport, onExport);
    } catch {}
    
    try {
      onExport?.();
    } catch (e) {}

    try {
      if (typeof URL.createObjectURL === "function") {
        const blob = new Blob([body], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.html`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }
    } catch (e) {}

    toast.success("Exported");
    onExport?.();
  };

  return (
    <div className="ios-screen space-y-4 overflow-y-auto">
      <div className="ios-nav flex items-center gap-3">
        <button onClick={onBack} className="text-ios-primary text-sm">
          ← Back
        </button>
        <div className="flex-1">
          <p className="ios-nav-small">AI Roadmap</p>
          <p className="ios-nav-title text-base truncate">{project?.title || "Your Project"}</p>
        </div>
      </div>

      {/* Goal summary */}
      {plan && (
        <div className="px-3 py-2 rounded-xl bg-[#007AFF]/8 border border-[#007AFF]/15">
          <p className="text-[13px] text-[#007AFF] font-medium">
            {plan.goal}
          </p>
        </div>
      )}

      {/* Progress card */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#007AFF]" />
            <div>
              <p className="text-sm font-semibold text-ios-label">Project Progress</p>
              <p className="text-xs text-ios-muted">
                {plan ? `${plan.steps.length} steps • ${formatMinutes(plan.totalEstimatedMinutes)} total` : "No plan loaded"}
              </p>
            </div>
          </div>
          <div className="text-lg font-bold text-ios-label">{projectProgress}%</div>
        </div>
        <Progress value={projectProgress} className="w-full h-2 rounded-full" />
      </Card>

      {/* Steps from AI Plan */}
      <div className="space-y-3">
        <h2 className="ios-section-title">Action Steps</h2>
        
        {plan && plan.steps.length > 0 ? (
          <div className="space-y-2">
            {plan.steps.map((step, index) => {
              const isExpanded = expandedSteps.has(step.id);
              const status = stepStatuses[index] || 'not-started';
              const isCompleted = status === 'completed';
              const isInProgress = status === 'in-progress';
              
              return (
                <Card key={step.id} className={`overflow-hidden ${isCompleted ? 'bg-green-50 border-green-200' : ''}`}>
                  {/* Step header - clickable */}
                  <div className="flex items-center gap-2 p-3">
                    <button
                      onClick={() => toggleStep(step.id)}
                      className="flex-1 flex items-center gap-3 text-left hover:bg-[#F9F9F9] transition-colors rounded-lg"
                    >
                      {/* Step icon with status */}
                      <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                        isCompleted 
                          ? 'bg-green-500' 
                          : isInProgress 
                            ? 'bg-amber-500' 
                            : `bg-gradient-to-br ${getStepColor(index)}`
                      }`}>
                        {isCompleted ? <Check className="w-5 h-5" /> : getStepIcon(step)}
                      </div>
                      
                      {/* Step info */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-[15px] font-semibold truncate ${isCompleted ? 'text-green-700 line-through' : 'text-[#1C1C1E]'}`}>
                          {index + 1}. {step.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[12px] text-[#8E8E93] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatMinutes(step.estimatedMinutes)}
                          </span>
                          <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${getDifficultyStyle(step.difficulty)}`}>
                            {step.difficulty}
                          </span>
                          {/* Status badge */}
                          <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                            isCompleted ? 'bg-green-100 text-green-700' :
                            isInProgress ? 'bg-amber-100 text-amber-700' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            {isCompleted ? '✓ Done' : isInProgress ? '● In Progress' : '○ Not Started'}
                          </span>
                        </div>
                      </div>
                      
                      {/* Expand indicator */}
                      <div className="flex-shrink-0 text-[#C7C7CC]">
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </div>
                    </button>
                    
                    {/* Action buttons */}
                    <div className="flex gap-1">
                      {!isCompleted && status !== 'skipped' && (
                        <button
                          onClick={() => onSkipStep?.(index)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 text-gray-700 text-[12px] font-medium rounded-full hover:bg-gray-300 transition-colors"
                        >
                          Skip
                        </button>
                      )}
                      {!isCompleted && status !== 'skipped' && (
                        <button
                          onClick={() => onStartStep?.(index)}
                          className={`flex items-center gap-1 px-3 py-1.5 text-white text-[12px] font-medium rounded-full transition-colors ${
                            status === 'postponed' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-[#007AFF] hover:bg-[#0056B3]'
                          }`}
                        >
                          <Play className="w-3 h-3" />
                          {status === 'postponed' ? 'Resume' : 'Start'}
                        </button>
                      )}
                      {!isCompleted && status !== 'skipped' && (
                        <button
                          onClick={() => onMarkStepDone?.(index)}
                          className="text-[12px] text-ios-primary font-medium hover:underline ml-1"
                        >
                          Mark done
                        </button>
                      )}
                      {isCompleted && (
                        <span className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 text-[12px] font-medium rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          Completed
                        </span>
                      )}
                      {status === 'skipped' && (
                        <span className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 text-yellow-700 text-[12px] font-medium rounded-full">
                          Skipped
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Expanded content */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-[#F2F2F7]">
                      {/* Summary */}
                      <p className="text-[14px] text-[#3C3C43] py-3">
                        {step.summary}
                      </p>
                      
                      {/* Substeps */}
                      {step.substeps.length > 0 && (
                        <div className="space-y-2 border-t border-[#F2F2F7] pt-3">
                          <p className="text-[12px] font-medium text-[#8E8E93] uppercase tracking-wide">
                            Substeps
                          </p>
                          {step.substeps.map((substep, subIdx) => (
                            <div key={substep.id} className="flex gap-3 py-1">
                              <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E5E5EA] flex items-center justify-center text-[11px] font-medium text-[#8E8E93]">
                                {subIdx + 1}
                              </div>
                              <div className="flex-1">
                                <p className="text-[14px] text-[#3C3C43]">
                                  {substep.detail}
                                </p>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="text-[12px] text-[#8E8E93] flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatMinutes(substep.estimatedMinutes)}
                                  </span>
                                  {substep.output && (
                                    <span className="text-[12px] text-[#007AFF]">
                                      → {substep.output}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          /* Fallback for projects without AI plan */
          <div className="ios-list">
            <div className="ios-list-row">
              <div>
                <p className="text-sm text-ios-label">No AI plan available</p>
                <p className="text-xs text-ios-muted">Create a new project with AI task breakdown</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="space-y-3 pt-2 pb-4">
        {/* View All Steps button */}
        {onOpenStepSelection && plan && (
          <Button
            variant="default"
            className="w-full justify-center bg-[#007AFF] hover:bg-[#0056B3] text-white"
            onClick={() => onOpenStepSelection()}
          >
            View All Steps
          </Button>
        )}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1 justify-center"
            onClick={() => onEditPlan?.()}
          >
            Edit Plan
          </Button>
          <Button
            variant="secondary"
            className="flex-1 justify-center"
            onClick={handleExport}
          >
            Export
          </Button>
        </div>
      </div>
    </div>
  );
}