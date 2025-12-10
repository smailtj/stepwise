// src/types/action-plan.ts

export interface Substep {
  id: string;
  detail: string;
  estimatedMinutes: number;
  output?: string;
}

export interface PlanStep {
  id: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
  substeps: Substep[];
  dayIndex?: number;
}

export interface DayPlan {
  dayIndex: number;
  stepIds: string[];
  totalMinutes: number;
}

export interface ScheduledPlan {
  goal: string;
  category: string;
  totalEstimatedMinutes: number;
  steps: PlanStep[];
  days: DayPlan[];
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  answer?: string;
}

export type PlanPhase = 
  | 'input' 
  | 'clarifying' 
  | 'generating' 
  | 'validating' 
  | 'complete' 
  | 'error';

export interface PlanGenerationState {
  phase: PlanPhase;
  goal: string;
  plan?: ScheduledPlan;
  clarifyingQuestions?: ClarifyingQuestion[];
  errors?: string[];
}
