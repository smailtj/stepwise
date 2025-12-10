// src/components/ai-task-breakdown.tsx
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { 
  Sparkles, Send, Clock, Target, Lightbulb, BookOpen, 
  Code, Dumbbell, ChevronDown, ChevronUp, RotateCcw, 
  CheckCircle2, Zap, Calendar, HelpCircle, ArrowRight,
  AlertCircle
} from "lucide-react";

import type { ScheduledPlan, PlanStep, Substep, ClarifyingQuestion, PlanGenerationState } from "../types/action-plan";
import { 
  generateActionPlan, 
  generateClarifyingQuestions, 
  isAmbiguousGoal 
} from "../lib/ai-service";
import { formatMinutes, formatTotalTime, extractDays } from "../lib/plan-utils";

interface AITaskBreakdownProps {
  onBack: () => void;
  onTaskGenerated?: (step: string) => void;
  onContinueToRoadmap?: (taskDescription: string, plan: ScheduledPlan) => void;
}

// ============================================
// ICONS & STYLING HELPERS
// ============================================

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

function getCategoryIcon(category: string) {
  switch (category) {
    case "academic": return <BookOpen className="w-5 h-5 text-[#007AFF]" />;
    case "coding": return <Code className="w-5 h-5 text-[#007AFF]" />;
    case "fitness": return <Dumbbell className="w-5 h-5 text-[#007AFF]" />;
    default: return <Sparkles className="w-5 h-5 text-[#007AFF]" />;
  }
}

function getDifficultyStyle(difficulty: PlanStep["difficulty"]) {
  switch (difficulty) {
    case "easy": return "bg-emerald-100 text-emerald-700";
    case "medium": return "bg-amber-100 text-amber-700";
    case "hard": return "bg-rose-100 text-rose-700";
  }
}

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

// AI thinking messages
const thinkingMessages = [
  "Understanding your goal...",
  "Analyzing complexity...",
  "Breaking into steps...",
  "Adding substeps...",
  "Estimating time...",
  "Building schedule...",
  "Finalizing plan..."
];

// ============================================
// MAIN COMPONENT
// ============================================

export function AITaskBreakdown({ onBack, onTaskGenerated, onContinueToRoadmap }: AITaskBreakdownProps) {
  const [state, setState] = useState<PlanGenerationState>({
    phase: 'input',
    goal: '',
  });
  
  const [thinkingPhase, setThinkingPhase] = useState(0);
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  const [activeDay, setActiveDay] = useState(1);
  const [viewMode, setViewMode] = useState<'all' | 'today'>('all');

  // Animate thinking messages
  useEffect(() => {
    if (state.phase === 'generating' || state.phase === 'validating') {
      const interval = setInterval(() => {
        setThinkingPhase(prev => (prev + 1) % thinkingMessages.length);
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [state.phase]);

  // Toggle step expansion
  const toggleStep = useCallback((stepId: string) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  }, []);

  // Handle goal submission
  const handleSubmitGoal = useCallback(async () => {
    const goal = state.goal.trim();
    if (!goal) {
      toast.error("Please describe what you want to accomplish");
      return;
    }

    // Check if goal is ambiguous
    if (isAmbiguousGoal(goal)) {
      setState(prev => ({ ...prev, phase: 'generating' }));
      
      try {
        const questions = await generateClarifyingQuestions(goal);
        setState(prev => ({
          ...prev,
          phase: 'clarifying',
          clarifyingQuestions: questions,
        }));
      } catch (error) {
        // If clarifying questions fail, proceed with generation anyway
        await generatePlan(goal);
      }
    } else {
      await generatePlan(goal);
    }
  }, [state.goal]);

  // Helper to detect category
  const detectCategory = (goal: string): string => {
    const lower = goal.toLowerCase();
    if (/research|paper|study|thesis|essay|article|literature|academic|assignment/i.test(lower)) return "academic";
    if (/code|app|software|website|api|program|develop|build.*app|feature/i.test(lower)) return "coding";
    if (/workout|exercise|fitness|health|diet|weight|run|gym/i.test(lower)) return "fitness";
    return "generic";
  };

  // Generate the plan
  const generatePlan = useCallback(async (goal: string, answers?: ClarifyingQuestion[]) => {
    setState(prev => ({ ...prev, phase: 'generating' }));
    setThinkingPhase(0);

    try {
      let plan: ScheduledPlan;

      // Always try calling the AI service (which now points to local Ollama)
      try {
        plan = await generateActionPlan(goal, answers);
        toast.success("Created your detailed action plan with Local AI!");
      } catch (apiError) {
        console.warn("Local AI failed.", apiError);
        // We removed the template fallback to force fixing the AI connection
        // But if you want it back, uncomment below:
        // plan = generateLocalPlan(goal, detectCategory(goal));
        throw apiError; 
      }

      // Expand first step by default
      if (plan && plan.steps.length > 0) {
        setExpandedSteps(new Set([plan.steps[0].id]));
      }

      setState(prev => ({
        ...prev,
        phase: 'complete',
        plan,
      }));

      onTaskGenerated?.(plan.steps.map(s => s.title).join('\n'));
    } catch (error) {
      console.error("Error generating plan:", error);
      setState(prev => ({
        ...prev,
        phase: 'error',
        errors: ['Failed to generate plan. Please ensure Ollama is running.'],
      }));
      toast.error("Failed to generate plan. Please try again.");
    }
  }, [onTaskGenerated]);

  // Handle clarifying question answers
  const handleSubmitAnswers = useCallback(async () => {
    const { clarifyingQuestions, goal } = state;
    if (!clarifyingQuestions) return;

    await generatePlan(goal, clarifyingQuestions);
  }, [state.clarifyingQuestions, state.goal, generatePlan]);

  // Update answer for a clarifying question
  const updateAnswer = useCallback((questionId: string, answer: string) => {
    setState(prev => ({
      ...prev,
      clarifyingQuestions: prev.clarifyingQuestions?.map(q =>
        q.id === questionId ? { ...q, answer } : q
      ),
    }));
  }, []);

  // Regenerate plan
  const handleRegenerate = useCallback(() => {
    setState(prev => ({
      ...prev,
      phase: 'input',
      plan: undefined,
      clarifyingQuestions: undefined,
      errors: undefined,
    }));
    setExpandedSteps(new Set());
  }, []);

  // Get steps for current day view
  const getVisibleSteps = useCallback((): PlanStep[] => {
    if (!state.plan) return [];
    
    if (viewMode === 'all') {
      return state.plan.steps;
    }
    
    // Today view - show steps for the active day
    const dayPlan = state.plan.days.find(d => d.dayIndex === activeDay);
    if (!dayPlan) return [];
    
    return dayPlan.stepIds
      .map(id => state.plan!.steps.find(s => s.id === id))
      .filter((s): s is PlanStep => s !== undefined);
  }, [state.plan, viewMode, activeDay]);

  // ============================================
  // RENDER HELPERS
  // ============================================

  // Render input phase
  const renderInputPhase = () => (
    <div className="flex-1 flex flex-col justify-center gap-4">
      <div className="text-center mb-2">
        <h1 className="text-[28px] font-bold text-[#1C1C1E] mb-1">What's your goal?</h1>
        <p className="text-[15px] text-[#8E8E93]">I'll create a detailed, realistic action plan</p>
      </div>
      
      <Card className="bg-white rounded-2xl shadow-sm border-0 overflow-hidden">
        <textarea
          value={state.goal}
          onChange={(e) => setState(prev => ({ ...prev, goal: e.target.value }))}
          placeholder="e.g., Write a 15-page research paper on social media effects in 10 days..."
          className="w-full min-h-[140px] p-4 text-[17px] text-[#1C1C1E] placeholder:text-[#C7C7CC] border-0 resize-none focus:outline-none focus:ring-0"
        />
        
        {/* Input footer */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#F9F9F9] border-t border-[#E5E5EA]">
          <div className="flex items-center gap-2">
            {state.goal && (
              <>
                <div className="p-1.5 rounded-lg bg-[#007AFF]/10">
                  {getCategoryIcon(detectCategory(state.goal))}
                </div>
                <span className="text-[13px] text-[#8E8E93] capitalize">
                  {detectCategory(state.goal)} task
                </span>
              </>
            )}
          </div>
          
          <Button
            onClick={handleSubmitGoal}
            disabled={!state.goal.trim()}
            className="bg-[#007AFF] hover:bg-[#0056B3] rounded-full px-5 py-2 flex items-center gap-2 text-[15px] font-semibold h-auto shadow-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Generate Plan
          </Button>
        </div>
      </Card>

      {/* Examples */}
      <div className="space-y-2">
        <p className="text-[13px] text-[#8E8E93] text-center">Try an example:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {[
            "Write a 10-page research paper in 7 days",
            "Build a React app with 5 features",
            "Train for a 5K run in 4 weeks",
          ].map((example) => (
            <button
              key={example}
              onClick={() => setState(prev => ({ ...prev, goal: example }))}
              className="px-3 py-1.5 rounded-full bg-white text-[12px] text-[#8E8E93] border border-[#E5E5EA] hover:bg-[#F2F2F7] transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // Render clarifying questions phase
  const renderClarifyingPhase = () => (
    <div className="flex-1 flex flex-col gap-4">
      <div className="text-center mb-2">
        <div className="w-12 h-12 rounded-full bg-[#FF9500]/15 flex items-center justify-center mx-auto mb-3">
          <HelpCircle className="w-6 h-6 text-[#FF9500]" />
        </div>
        <h1 className="text-[22px] font-bold text-[#1C1C1E] mb-1">A few quick questions</h1>
        <p className="text-[15px] text-[#8E8E93]">Help me create a better plan for you</p>
      </div>
      
      <Card className="bg-white rounded-2xl shadow-sm border-0 p-4 space-y-4">
        {state.clarifyingQuestions?.map((q, idx) => (
          <div key={q.id} className="space-y-2">
            <label className="text-[15px] font-medium text-[#1C1C1E]">
              {idx + 1}. {q.question}
            </label>
            <input
              type="text"
              value={q.answer || ''}
              onChange={(e) => updateAnswer(q.id, e.target.value)}
              placeholder="Your answer..."
              className="w-full px-3 py-2.5 rounded-xl border border-[#E5E5EA] text-[15px] focus:outline-none focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20"
            />
          </div>
        ))}
      </Card>

      <div className="flex gap-3">
        <Button
          variant="ghost"
          onClick={() => setState(prev => ({ ...prev, phase: 'input' }))}
          className="flex-1 rounded-xl py-3 text-[15px] font-medium text-[#8E8E93] h-auto"
        >
          Back
        </Button>
        <Button
          onClick={handleSubmitAnswers}
          className="flex-1 bg-[#007AFF] hover:bg-[#0056B3] rounded-xl py-3 text-[15px] font-semibold h-auto"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );

  // Render loading/generating phase
  const renderGeneratingPhase = () => (
    <div className="flex-1 flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center">
          <Sparkles className="w-12 h-12 text-white animate-pulse" />
        </div>
        <div className="absolute inset-0 rounded-full border-4 border-[#007AFF]/30 animate-ping" />
      </div>
      
      <div className="text-center">
        <p className="text-[17px] font-semibold text-[#1C1C1E] mb-1">
          {thinkingMessages[thinkingPhase]}
        </p>
        <p className="text-[13px] text-[#8E8E93]">Creating your personalized roadmap</p>
      </div>
      
      {/* Progress dots */}
      <div className="flex gap-2">
        {thinkingMessages.map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              idx <= thinkingPhase ? "bg-[#007AFF]" : "bg-[#E5E5EA]"
            }`}
          />
        ))}
      </div>
    </div>
  );

  // Render a single substep
  const renderSubstep = (substep: Substep, index: number) => (
    <div key={substep.id} className="flex gap-3 py-2">
      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#E5E5EA] flex items-center justify-center text-[11px] font-medium text-[#8E8E93]">
        {index + 1}
      </div>
      <div className="flex-1">
        <p className="text-[14px] text-[#3C3C43] leading-relaxed">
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
  );

  // Render a single step card
  const renderStepCard = (step: PlanStep, index: number) => {
    const isExpanded = expandedSteps.has(step.id);
    
    return (
      <Card 
        key={step.id}
        className="bg-white rounded-xl border-0 shadow-sm overflow-hidden"
      >
        {/* Step header */}
        <button
          onClick={() => toggleStep(step.id)}
          className="w-full flex items-center gap-3 p-3 text-left hover:bg-[#F9F9F9] transition-colors"
        >
          {/* Step icon */}
          <div className={`flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br ${getStepColor(index)} flex items-center justify-center text-white`}>
            {getStepIcon(step)}
          </div>
          
          {/* Step info */}
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-semibold text-[#1C1C1E]">
              {step.title}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[12px] text-[#8E8E93] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatMinutes(step.estimatedMinutes)}
              </span>
              <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${getDifficultyStyle(step.difficulty)}`}>
                {step.difficulty}
              </span>
              <span className="text-[11px] text-[#8E8E93]">
                {step.substeps.length} substeps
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
        
        {/* Expanded content */}
        {isExpanded && (
          <div className="px-3 pb-3 border-t border-[#F2F2F7]">
            {/* Summary */}
            <p className="text-[14px] text-[#3C3C43] py-3 pl-[52px]">
              {step.summary}
            </p>
            
            {/* Substeps */}
            <div className="pl-[52px] space-y-1 border-t border-[#F2F2F7] pt-2">
              <p className="text-[12px] font-medium text-[#8E8E93] uppercase tracking-wide mb-2">
                Substeps
              </p>
              {step.substeps.map((substep, idx) => renderSubstep(substep, idx))}
            </div>
          </div>
        )}
      </Card>
    );
  };

  // Render the plan/results phase
  const renderCompletedPhase = () => {
    const plan = state.plan!;
    const visibleSteps = getVisibleSteps();
    const deadline = extractDays(plan.goal);
    
    return (
      <div className="flex-1 flex flex-col gap-3 overflow-hidden">
        {/* Results header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#34C759]/15">
              <CheckCircle2 className="w-5 h-5 text-[#34C759]" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#1C1C1E]">Your Action Plan</p>
              <p className="text-[13px] text-[#8E8E93]">
                {plan.steps.length} steps • {formatTotalTime(plan.totalEstimatedMinutes)}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleRegenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F2F2F7] text-[13px] text-[#8E8E93] hover:bg-[#E5E5EA] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Plan
          </button>
        </div>

        {/* Goal summary */}
        <div className="px-3 py-2 rounded-xl bg-[#007AFF]/8 border border-[#007AFF]/15">
          <p className="text-[13px] text-[#007AFF] font-medium">
            {plan.goal}
          </p>
        </div>

        {/* Schedule overview */}
        {plan.days && plan.days.length > 1 && (
          <Card className="bg-white rounded-xl border-0 shadow-sm p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#007AFF]" />
                <span className="text-[13px] font-medium text-[#1C1C1E]">
                  {deadline ? `${deadline}-Day Schedule` : 'Schedule'}
                </span>
              </div>
              
              {/* View toggle */}
              <div className="flex rounded-lg bg-[#F2F2F7] p-0.5">
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
                    viewMode === 'all' ? 'bg-white text-[#1C1C1E] shadow-sm' : 'text-[#8E8E93]'
                  }`}
                >
                  All Steps
                </button>
                <button
                  onClick={() => setViewMode('today')}
                  className={`px-2.5 py-1 rounded-md text-[12px] font-medium transition-colors ${
                    viewMode === 'today' ? 'bg-white text-[#1C1C1E] shadow-sm' : 'text-[#8E8E93]'
                  }`}
                >
                  By Day
                </button>
              </div>
            </div>
            
            {/* Day pills */}
            {viewMode === 'today' && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {plan.days.map((day) => (
                  <button
                    key={day.dayIndex}
                    onClick={() => setActiveDay(day.dayIndex)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                      activeDay === day.dayIndex
                        ? 'bg-[#007AFF] text-white'
                        : 'bg-[#F2F2F7] text-[#8E8E93]'
                    }`}
                  >
                    Day {day.dayIndex}
                    <span className="ml-1 opacity-70">{formatMinutes(day.totalMinutes)}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Steps list */}
        <div className="flex-1 overflow-y-auto space-y-2 pb-2">
          {visibleSteps.length > 0 ? (
            visibleSteps.map((step, idx) => renderStepCard(step, idx))
          ) : (
            <Card className="bg-white rounded-xl p-6 text-center border-0 shadow-sm">
              <p className="text-[15px] text-[#8E8E93]">No steps for this day</p>
            </Card>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <Button
            onClick={() => onContinueToRoadmap?.(state.goal, plan)}
            className="w-full bg-[#34C759] hover:bg-[#2DB14E] rounded-xl py-3 text-[17px] font-semibold h-auto shadow-sm"
          >
            Continue to Roadmap →
          </Button>
          
          <Button
            variant="ghost"
            onClick={handleRegenerate}
            className="w-full rounded-xl py-3 text-[17px] font-medium text-[#007AFF] h-auto hover:bg-[#007AFF]/10"
          >
            Start Over
          </Button>
        </div>
      </div>
    );
  };

  // Render error phase
  const renderErrorPhase = () => (
    <div className="flex-1 flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 rounded-full bg-[#FF3B30]/15 flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-[#FF3B30]" />
      </div>
      <div className="text-center">
        <p className="text-[17px] font-semibold text-[#1C1C1E] mb-1">Something went wrong</p>
        <p className="text-[13px] text-[#8E8E93]">{state.errors?.[0] || 'Please try again'}</p>
      </div>
      <Button
        onClick={handleRegenerate}
        className="bg-[#007AFF] hover:bg-[#0056B3] rounded-xl px-6 py-2.5 text-[15px] font-semibold h-auto"
      >
        Try Again
      </Button>
    </div>
  );

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="ios-screen h-screen flex flex-col bg-[#F2F2F7]">
      {/* Header */}
      <div className="px-4 pt-3 pb-2 bg-[#F2F2F7]">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-[#007AFF] text-[15px] font-medium">
            ← Back
          </button>
          <div className="flex-1 text-center">
            <p className="text-[17px] font-semibold text-[#1C1C1E]">StepWise AI</p>
          </div>
          <div className="w-12" />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col px-4 pb-4 gap-4 overflow-hidden">
        {state.phase === 'input' && renderInputPhase()}
        {state.phase === 'clarifying' && renderClarifyingPhase()}
        {(state.phase === 'generating' || state.phase === 'validating') && renderGeneratingPhase()}
        {state.phase === 'complete' && state.plan && renderCompletedPhase()}
        {state.phase === 'error' && renderErrorPhase()}
      </div>
    </div>
  );
}