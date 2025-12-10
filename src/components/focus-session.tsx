// src/components/focus-session.tsx - COMPLETE UPDATED
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { useState, useEffect, useCallback } from "react";
import type { ScheduledPlan } from "../types/action-plan";

interface FocusSessionProps {
  onBack: () => void;
  onComplete?: () => void;
  onGiveUp?: (reason: string, stepStatus: 'skipped' | 'postponed') => void;
  onEditPlan?: () => void;
  plan?: ScheduledPlan;
  currentStepIndex?: number;
  task?: {
    title: string;
    aiBreakdown?: string[];
    currentStepIndex?: number;
  };
  taskComplexity?: "simple" | "moderate" | "complex";
}

export function FocusSession({
  onBack,
  onComplete,
  onGiveUp,
  onEditPlan,
  plan,
  currentStepIndex = 0,
  task,
  taskComplexity = "moderate",
}: FocusSessionProps) {
  // Get the current step from the plan (AI-generated)
  const currentPlanStep = plan?.steps[currentStepIndex];
  
  const getAISuggestedDuration = useCallback(() => {
    // If we have a plan step, use its estimated time
    if (currentPlanStep) {
      return currentPlanStep.estimatedMinutes * 60; // convert to seconds
    }
    switch (taskComplexity) {
      case "simple":
        return 15 * 60;
      case "moderate":
        return 25 * 60;
      case "complex":
        return 45 * 60;
      default:
        return 25 * 60;
    }
  }, [taskComplexity, currentPlanStep]);

  const [showSetup, setShowSetup] = useState(true);
  const [customMinutes, setCustomMinutes] = useState("");
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showSystemInfo, setShowSystemInfo] = useState(false);
  const [showGiveUpModal, setShowGiveUpModal] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [showTooDifficultOptions, setShowTooDifficultOptions] = useState(false);
  const [selectedGiveUpReason, setSelectedGiveUpReason] = useState<string | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setHasCompleted(true);
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeRemaining, onComplete]);

  useEffect(() => {
    if (totalDuration > 0) {
      setHasCompleted(false);
    }
  }, [totalDuration]);

  const startTimer = useCallback((minutes: number) => {
    const seconds = Math.max(0, Math.floor(minutes * 60));
    setTimeRemaining(seconds);
    setTotalDuration(seconds);
    setShowSetup(false);
    setIsRunning(true);
    setHasCompleted(false);
  }, []);

  const handleAIRecommendationClick = useCallback(() => {
    const aiDurationSeconds = getAISuggestedDuration();
    const aiMinutes = Math.round(aiDurationSeconds / 60);
    startTimer(aiMinutes);
  }, [getAISuggestedDuration, startTimer]);

  const handleCustomStart = useCallback(() => {
    const mins = parseInt(customMinutes, 10);
    if (!isNaN(mins) && mins >= 1 && mins <= 120) {
      startTimer(mins);
      setCustomMinutes("");
    }
  }, [customMinutes, startTimer]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, []);

  const progress = totalDuration > 0 
    ? ((totalDuration - timeRemaining) / totalDuration) * 100 
    : 0;

  const getComplexityLabel = useCallback(() => {
    // Use the plan step difficulty if available
    if (currentPlanStep) {
      switch (currentPlanStep.difficulty) {
        case "easy":
          return { text: "Simple Task", color: "text-[#10B981]", time: `${currentPlanStep.estimatedMinutes} min` };
        case "hard":
          return { text: "Complex Task", color: "text-[#EF4444]", time: `${currentPlanStep.estimatedMinutes} min` };
        default:
          return { text: "Moderate Task", color: "text-[#F59E0B]", time: `${currentPlanStep.estimatedMinutes} min` };
      }
    }
    switch (taskComplexity) {
      case "simple":
        return { text: "Simple Task", color: "text-[#10B981]", time: "15 min" };
      case "moderate":
        return { text: "Moderate Task", color: "text-[#F59E0B]", time: "25 min" };
      case "complex":
        return { text: "Complex Task", color: "text-[#EF4444]", time: "45 min" };
      default:
        return { text: "Moderate Task", color: "text-[#F59E0B]", time: "25 min" };
    }
  }, [taskComplexity, currentPlanStep]);

  const complexity = getComplexityLabel();
  const recommendedDuration = Math.round(getAISuggestedDuration() / 60);
  
  // Get step info from either the plan or the task prop
  const currentStepTitle = currentPlanStep?.title || task?.aiBreakdown?.[task?.currentStepIndex || 0] || "Current Task";
  const stepNumber = currentStepIndex + 1;
  const totalSteps = plan?.steps.length || task?.aiBreakdown?.length || 1;

  const GIVE_UP_REASONS = [
    { text: "📱 Got distracted", status: "postponed" as const },
    { text: "🤔 Too difficult/confusing", status: "postponed" as const },
    { text: "📚 Missing resources/info", status: "postponed" as const },
    { text: "😴 Tired/unmotivated", status: "postponed" as const },
    { text: "⚠️ Interrupted by something urgent", status: "postponed" as const },
    { text: "❓ Other reason", status: "postponed" as const },
  ];

  // Handle give-up reason selection
  const handleGiveUpReasonSelect = useCallback((reason: string, status: 'skipped' | 'postponed') => {
    setSelectedGiveUpReason(reason);
    
    if (reason === "🤔 Too difficult/confusing") {
      // Show the Edit Plan option
      setShowTooDifficultOptions(true);
    } else {
      // For all other reasons, mark as postponed and go back
      setIsRunning(false);
      setShowGiveUpModal(false);
      
      if (onGiveUp) {
        onGiveUp(reason, status);
      }
      
      onBack();
    }
  }, [onGiveUp, onBack]);

  // Handle the "too difficult" flow - Edit Plan option
  const handleEditPlan = useCallback(() => {
    setIsRunning(false);
    setShowGiveUpModal(false);
    setShowTooDifficultOptions(false);
    
    if (onGiveUp) {
      onGiveUp(selectedGiveUpReason || "Too difficult/confusing", 'postponed');
    }
    
    setSelectedGiveUpReason(null);
    
    // Navigate to edit plan (AI Task Breakdown)
    if (onEditPlan) {
      onEditPlan();
    } else {
      onBack();
    }
  }, [selectedGiveUpReason, onGiveUp, onEditPlan, onBack]);

  const handleBackToDashboard = useCallback(() => {
    setIsRunning(false);
    setShowGiveUpModal(false);
    setShowTooDifficultOptions(false);
    
    if (onGiveUp) {
      onGiveUp(selectedGiveUpReason || "Too difficult/confusing", 'postponed');
    }
    
    setSelectedGiveUpReason(null);
    onBack();
  }, [selectedGiveUpReason, onGiveUp, onBack]);

  const handleCancelGiveUp = useCallback(() => {
    setShowGiveUpModal(false);
    setShowTooDifficultOptions(false);
    setSelectedGiveUpReason(null);
  }, []);

  const handleComplete = useCallback(() => {
    if (timeRemaining > 0) {
      if (window.confirm("Complete session early?")) {
        setHasCompleted(true);
        setIsRunning(false);
        onComplete?.();
      }
    } else {
      setHasCompleted(true);
      onComplete?.();
    }
  }, [timeRemaining, onComplete]);

  const handleRestart = useCallback(() => {
    setShowSetup(true);
    setIsRunning(false);
    setTimeRemaining(0);
    setTotalDuration(0);
    setHasCompleted(false);
    setShowTooDifficultOptions(false);
    setSelectedGiveUpReason(null);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleCustomStart();
    }
  }, [handleCustomStart]);

  // Render Give Up modal
  const renderModal = () => {
    // Step 1: Reason Selection
    if (showGiveUpModal && !showTooDifficultOptions) {
      return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl space-y-5">
            <h2 className="text-lg font-bold text-ios-label">Why are you stopping?</h2>
            <p className="text-sm text-ios-muted">
              This step will be marked as <span className="font-semibold text-blue-600">postponed</span> so you can return to it later.
            </p>

            <div className="space-y-3">
              {GIVE_UP_REASONS.map(({ text, status }) => (
                <button
                  key={text}
                  onClick={() => handleGiveUpReasonSelect(text, status)}
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-ios-label font-medium transition-colors"
                >
                  {text}
                </button>
              ))}
            </div>

            <Button 
              onClick={handleCancelGiveUp}
              variant="secondary"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </div>
      );
    }

    // Step 2: Edit Plan Option (only for "Too difficult/confusing")
    if (showTooDifficultOptions) {
      return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl space-y-6">
            <div className="text-center">
              <div className="text-5xl mb-4">🤔</div>
              <h2 className="text-lg font-bold text-ios-label mb-2">Task Too Difficult?</h2>
              <p className="text-ios-muted mb-1">
                This step will be marked as <span className="font-semibold text-blue-600">postponed</span>.
              </p>
              <p className="text-ios-muted">
                Would you like to adjust your plan or return to dashboard?
              </p>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleEditPlan}
                className="w-full text-left px-6 py-4 bg-ios-primary hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-lg mb-1">📝 Edit Plan</div>
                    <div className="text-sm text-blue-100">
                      Adjust task complexity or get help
                    </div>
                  </div>
                  <span className="text-2xl">→</span>
                </div>
              </button>

              <button
                onClick={handleBackToDashboard}
                className="w-full text-left px-6 py-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-ios-label font-medium transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-lg mb-1">🏠 Return to Dashboard</div>
                    <div className="text-sm text-ios-muted">
                      Go back to main dashboard
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={handleCancelGiveUp}
                className="text-sm text-ios-muted hover:text-ios-label underline transition-colors"
              >
                Cancel and return to session
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Setup screen
  if (showSetup) {
    return (
      <>
        <div className="ios-screen space-y-5">
          <div className="ios-nav flex items-center gap-3">
            <button onClick={onBack} className="text-ios-primary text-sm">
              ← Back
            </button>
            <div>
              <p className="ios-nav-small">Focus Session</p>
              <p className="ios-nav-title text-base">Setup Timer</p>
            </div>
          </div>

          <Button
            className="w-full justify-center"
            onClick={() => setShowSystemInfo(true)}
          >
            📘 Learn About Focus Sessions
          </Button>

          {showSystemInfo && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
              <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl space-y-4">
                <h2 className="text-lg font-bold text-ios-label">Focus Session Features</h2>
                <ul className="space-y-2 text-sm text-ios-muted">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Pomodoro-style timer with visual progress bar</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Quick select durations (15 / 25 / 45 minutes)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Custom time input (1–120 minutes)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Pause / Resume functionality</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>AI-suggested duration based on step complexity</span>
                  </li>
                </ul>
                <Button
                  onClick={() => setShowSystemInfo(false)}
                  className="w-full mt-4"
                >
                  Close
                </Button>
              </div>
            </div>
          )}

          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-[rgba(10,132,255,0.12)] flex items-center justify-center text-xl">
                ⏱️
              </div>
              <div>
                <p className="text-sm font-semibold text-ios-label">Current Task</p>
                <p className="text-lg font-bold text-ios-label">{task?.title || currentPlanStep?.title || "Focus Session"}</p>
                <p className="text-xs text-ios-muted">
                  Step {stepNumber} of {totalSteps}: {currentStepTitle}
                </p>
              </div>
            </div>
          </Card>

          <Card
            className="p-5 space-y-3 cursor-pointer hover:shadow-md transition-shadow"
            onClick={handleAIRecommendationClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && handleAIRecommendationClick()}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[rgba(52,199,89,0.12)] flex items-center justify-center text-lg">
                🤖
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ios-label">AI Recommendation</p>
                <p className="text-xs text-ios-muted">
                  Based on task complexity ({complexity.text})
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-[#EEF2FF] to-[#FAF5FF] p-4 rounded-lg border border-[#C7D2FE]">
              <p className="text-sm text-[#4C1D95]">
                Suggested: <span className="font-bold text-lg">{complexity.time}</span> focus session
              </p>
              <p className="text-xs text-[#8B5CF6] mt-1">
                👆 Click to start AI-recommended session
              </p>
            </div>
          </Card>

          <div className="space-y-3">
            <h2 className="ios-section-title">Quick Select</h2>
            <div className="grid grid-cols-3 gap-3">
              {[15, 25, 45].map((t) => (
                <button
                  key={t}
                  onClick={() => startTimer(t)}
                  className={`h-20 flex flex-col items-center justify-center gap-2 rounded-xl font-semibold transition-all ${
                    recommendedDuration === t
                      ? "bg-ios-primary text-white"
                      : "bg-white border border-ios-border hover:bg-gray-50"
                  }`}
                >
                  <span className="text-2xl">
                    {t === 15 ? "⚡" : t === 25 ? "🎯" : "🔥"}
                  </span>
                  <span>{t} min</span>
                  {recommendedDuration === t && (
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">AI Pick</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="ios-section-title">Custom Duration</h2>
            <Card className="p-4">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value.replace(/[^0-9]/g, ""))}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter minutes (1-120)"
                    className="ios-input"
                    aria-label="Custom minutes"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-ios-muted text-sm">
                    minutes
                  </span>
                </div>
                <Button
                  onClick={handleCustomStart}
                  disabled={!customMinutes || parseInt(customMinutes, 10) < 1 || parseInt(customMinutes, 10) > 120}
                  className="px-6"
                >
                  Start
                </Button>
              </div>
            </Card>
          </div>
        </div>
        {renderModal()}
      </>
    );
  }

  // Active session screen
  const sessionStatus = hasCompleted ? "complete" : isRunning ? "running" : "paused";
  const isComplete = hasCompleted || timeRemaining === 0;

  return (
    <>
      <div className="ios-screen space-y-5">
        <div className="ios-nav flex items-center justify-between">
          <button
            onClick={() => {
              if (isRunning || timeRemaining > 0) {
                if (window.confirm("Exit session? Progress will be lost.")) {
                  onBack();
                }
              } else {
                onBack();
              }
            }}
            className="text-ios-primary text-sm"
          >
            ← Back
          </button>
          <div className="text-center">
            <p className="ios-nav-small">Focus Session</p>
            <p className="ios-nav-title text-base">
              {sessionStatus === "running" ? "In Progress" : 
               sessionStatus === "paused" ? "Paused" : "Complete"}
            </p>
          </div>
          <div className="w-10"></div>
        </div>

        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-ios-label">{task?.title || currentPlanStep?.title || "Focus Session"}</p>
              <p className="text-xs text-ios-muted">
                Step {stepNumber} of {totalSteps} • {formatTime(timeRemaining)} remaining
              </p>
            </div>
            <div className={`text-xs px-3 py-1 rounded-full ${
              sessionStatus === "running" ? "bg-green-100 text-green-800" :
              sessionStatus === "paused" ? "bg-yellow-100 text-yellow-800" :
              "bg-purple-100 text-purple-800"
            }`}>
              {sessionStatus === "running" ? "● Running" : 
               sessionStatus === "paused" ? "⏸ Paused" : "✓ Complete"}
            </div>
          </div>
          
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-xs text-ios-muted mb-1">Current Step</p>
            <p className="text-sm font-medium text-ios-label">{currentStepTitle}</p>
          </div>
        </Card>

        <Card className="p-6 text-center space-y-6">
          <div className={`text-5xl font-bold ${
            isComplete ? "text-green-600" : 
            timeRemaining < 300 ? "text-red-600" : 
            "text-ios-primary"
          }`}>
            {formatTime(timeRemaining)}
          </div>

          <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
            <div className="text-6xl">
              {isComplete ? "🎉" : 
               progress < 33 ? "🌱" : 
               progress < 66 ? "🌿" : "🌳"}
            </div>
            <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
              <Progress value={progress} className="w-24 h-2" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-ios-muted">Progress</span>
              <span className="text-lg font-bold text-green-600">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="w-full h-3" />
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 text-center">
            <div className="text-xs text-ios-muted mb-1">Time Elapsed</div>
            <div className="text-lg font-bold text-ios-label">{formatTime(totalDuration - timeRemaining)}</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-xs text-ios-muted mb-1">Time Remaining</div>
            <div className="text-lg font-bold text-ios-primary">{formatTime(timeRemaining)}</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-xs text-ios-muted mb-1">Total Session</div>
            <div className="text-lg font-bold text-ios-label">{Math.floor(totalDuration / 60)} min</div>
          </Card>
        </div>

        <div className="space-y-3">
          <div className="flex gap-3">
            <Button
              onClick={() => setIsRunning(!isRunning)}
              disabled={isComplete}
              variant="secondary"
              className="flex-1 justify-center"
            >
              {isRunning ? '⏸️ PAUSE' : '▶️ RESUME'}
            </Button>
            <Button
              onClick={handleComplete}
              className="flex-1 justify-center bg-green-600 hover:bg-green-700"
            >
              {isComplete ? '✓ FINISHED' : '⏹️ COMPLETE'}
            </Button>
            <Button
              onClick={() => setShowGiveUpModal(true)}
              disabled={isComplete}
              variant="secondary"
              className="flex-1 justify-center text-red-600 border-red-200 hover:bg-red-50"
            >
              ⚠️ STOP
            </Button>
          </div>

          <Button
            onClick={handleRestart}
            variant="secondary"
            className="w-full justify-center"
          >
            🔄 RESTART SESSION
          </Button>
        </div>
      </div>
      
      {renderModal()}
    </>
  );
}
