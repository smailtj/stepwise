// src/components/StepSelectionScreen.tsx - Main task selection screen
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { toast } from "sonner";
import type { ScheduledPlan } from "../types/action-plan";
import { useMemo } from "react";

type StepStatus = 'completed' | 'skipped' | 'postponed' | 'not-started';

interface StepSelectionScreenProps {
  plan: ScheduledPlan;
  projectTitle: string;
  stepStatuses: StepStatus[];
  onStartStep: (stepIndex: number) => void;
  onSkipStep: (stepIndex: number) => void;
  onMarkDone: (stepIndex: number) => void;
  onBack: () => void;
  onEditPlan?: () => void;
}

// Helper to format minutes
function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function StepSelectionScreen({ 
  plan,
  projectTitle,
  stepStatuses,
  onStartStep,
  onSkipStep,
  onMarkDone,
  onBack,
  onEditPlan,
}: StepSelectionScreenProps) {
  
  const getStatusText = (status: StepStatus) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'skipped': return 'Skipped';
      case 'postponed': return 'Postponed';
      default: return 'Not started';
    }
  };

  const getStatusBadgeColor = (status: StepStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'skipped': return 'bg-yellow-100 text-yellow-800';
      case 'postponed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getStepNumberStyle = (status: StepStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-500 text-white';
      case 'skipped': return 'bg-yellow-500 text-white';
      case 'postponed': return 'bg-blue-500 text-white';
      default: return 'bg-gray-200 text-gray-600';
    }
  };

  const totalMinutes = plan.steps.reduce((sum, step) => sum + step.estimatedMinutes, 0);

  // Calculate progress (completed + skipped count toward 100%)
  const projectProgress = useMemo(() => {
    if (plan.steps.length === 0) return 0;
    const doneCount = stepStatuses.filter(s => s === 'completed' || s === 'skipped').length;
    return Math.round((doneCount / plan.steps.length) * 100);
  }, [plan, stepStatuses]);

  const handleStartNextStep = () => {
    const nextIndex = stepStatuses.findIndex(s => s === 'not-started' || s === 'postponed');
    if (nextIndex !== -1) {
      onStartStep(nextIndex);
    }
  };

  const hasAvailableSteps = stepStatuses.some(s => s === 'not-started' || s === 'postponed');

  const handleExport = () => {
    const stepsHtml = plan.steps.map((step, idx) => {
      const substepsHtml = step.substeps.map(sub => 
        `<li>${sub.detail} (${formatMinutes(sub.estimatedMinutes)})</li>`
      ).join("");
      return `<li><strong>${step.title}</strong> - ${formatMinutes(step.estimatedMinutes)}<ul>${substepsHtml}</ul></li>`;
    }).join("");
    
    const body = `<!doctype html><html><head><meta charset="utf-8" /><title>${projectTitle} - Plan</title><meta name="viewport" content="width=device-width,initial-scale=1" /><style>body{font-family:system-ui,-apple-system,sans-serif;padding:24px;max-width:800px;margin:0 auto;}h1{color:#1e293b;}h2{color:#334155;margin-top:24px;}p{color:#64748b;}ul{margin:8px 0;}li{margin:4px 0;}</style></head><body><h1>${projectTitle}</h1><p>${plan.goal}</p><h2>Action Plan</h2><p>Total time: ${formatMinutes(plan.totalEstimatedMinutes)}</p><ol>${stepsHtml}</ol></body></html>`;

    const blob = new Blob([body], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectTitle.replace(/\s+/g, "-").toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  return (
    <div className="ios-screen space-y-5 overflow-y-auto pb-8">
      {/* Header */}
      <div className="ios-nav flex items-center gap-3">
        <button onClick={onBack} className="text-ios-primary text-sm">
          ← Back
        </button>
        <div>
          <p className="ios-nav-small">TASK STEPS</p>
          <p className="ios-nav-title text-base">{projectTitle}</p>
        </div>
      </div>

      {/* Progress Card */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[rgba(10,132,255,0.12)] flex items-center justify-center text-lg">
              📋
            </div>
            <div>
              <p className="text-sm font-semibold text-ios-label">Select a Step</p>
              <p className="text-xs text-ios-muted">
                {plan.steps.length} steps • {formatMinutes(totalMinutes)} total
              </p>
            </div>
          </div>
          <div className="text-lg font-bold text-ios-label">{projectProgress}%</div>
        </div>
        <Progress value={projectProgress} className="w-full h-2 rounded-full" />
      </Card>

      {/* AI Breakdown Section */}
      <div className="space-y-3">
        <h2 className="ios-section-title">AI Breakdown</h2>
        
        <div className="bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          {plan.steps.map((step, index) => {
            const status = stepStatuses[index] || 'not-started';
            const isActionable = status === 'not-started' || status === 'postponed';
            
            return (
              <div key={step.id} className="px-4 py-4">
                {/* Row: Step number, title, time, status badge, and action buttons */}
                <div className="flex items-center">
                  {/* Step number */}
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mr-3 ${getStepNumberStyle(status)}`}>
                    {index + 1}
                  </div>
                  
                  {/* Title and meta info */}
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-[15px] font-medium text-ios-label leading-snug">{step.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-ios-muted">
                        {step.estimatedMinutes} minutes
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadgeColor(status)}`}>
                        {getStatusText(status)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Action buttons inline on the right */}
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {isActionable ? (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); onSkipStep(index); }}
                          className="px-4 py-1.5 text-[13px] font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-full"
                        >
                          Skip
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onStartStep(index); }}
                          className="px-4 py-1.5 text-[13px] font-medium text-white rounded-full" style={{ backgroundColor: '#007AFF' }}
                        >
                          {status === 'postponed' ? 'Resume' : 'Start'}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); onMarkDone(index); }}
                          className="px-2 py-1.5 text-[13px] font-medium text-[#007AFF] hover:underline"
                        >
                          Mark done
                        </button>
                      </>
                    ) : status === 'completed' ? (
                      <span className="text-xs font-medium text-green-600">✓ Done</span>
                    ) : status === 'skipped' ? (
                      <span className="text-xs font-medium text-yellow-600">Skipped</span>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="space-y-3 pt-2">
        {hasAvailableSteps && (
          <Button 
            className="w-full justify-center bg-[#007AFF] hover:bg-[#0056B3]"
            onClick={handleStartNextStep}
          >
            Start Next Available Step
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
        <Button 
          variant="ghost" 
          className="w-full justify-center text-ios-muted"
          onClick={onBack}
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
