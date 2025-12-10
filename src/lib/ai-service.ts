// src/lib/ai-service.ts
import type { ScheduledPlan, PlanStep, ClarifyingQuestion, Substep, DayPlan } from '../types/action-plan';
import { generateId, extractDays } from './plan-utils';

const OLLAMA_URL = 'http://localhost:11434/api/chat';
const MODEL_NAME = 'qwen2.5:3b'; // Fast model, good at JSON
const AI_TIMEOUT_MS = 60000; // 60 second timeout

// Helper to add timeout to fetch
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Check if a goal is ambiguous and needs clarification
 */
export function isAmbiguousGoal(goal: string): boolean {
  const lower = goal.toLowerCase();
  
  // Very short goals are ambiguous
  if (goal.split(' ').length < 4) {
    return true;
  }
  
  // Goals without specific metrics or deadlines might need clarification
  const hasDeadline = /\d+\s*(day|week|month|hour)/i.test(goal);
  const hasSpecificOutput = /paper|app|website|report|project|presentation|essay|code/i.test(lower);
  
  // If it has both a deadline and specific output, it's probably clear enough
  if (hasDeadline && hasSpecificOutput) {
    return false;
  }
  
  // Otherwise, might benefit from clarification
  return !hasDeadline;
}

/**
 * Generate clarifying questions for an ambiguous goal
 */
export async function generateClarifyingQuestions(goal: string): Promise<ClarifyingQuestion[]> {
  const systemPrompt = `You are a helpful assistant that asks clarifying questions about goals.
Given the user's goal, generate 2-3 questions to help create a better action plan.
Output strictly valid JSON (no markdown, no text before/after).
Format:
{
  "questions": [
    { "id": "q1", "question": "Your question here?" }
  ]
}`;

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Goal: ${goal}\n\n/no_think` }  // Disable thinking mode
        ],
        stream: false,
        format: 'json'
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.message?.content || '{}';
    
    // Handle empty content from thinking mode
    if (!content || content === '{}') {
      throw new Error('Empty response');
    }
    
    const parsed = JSON.parse(content);
    
    return (parsed.questions || []).map((q: { id?: string; question: string }, idx: number) => ({
      id: q.id || `q${idx + 1}`,
      question: q.question
    }));
  } catch (error) {
    console.error('Error generating clarifying questions:', error);
    // Return default questions if AI fails
    return [
      { id: 'q1', question: 'What is your deadline for this goal?' },
      { id: 'q2', question: 'What specific outcome do you want to achieve?' }
    ];
  }
}

/**
 * Generate an action plan using local Ollama
 */
export async function generateActionPlan(
  goal: string,
  clarifyingAnswers?: ClarifyingQuestion[]
): Promise<ScheduledPlan> {
  // Build context from clarifying questions if available
  let additionalContext = '';
  if (clarifyingAnswers && clarifyingAnswers.length > 0) {
    const answersText = clarifyingAnswers
      .filter(q => q.answer)
      .map(q => `${q.question}: ${q.answer}`)
      .join('. ');
    if (answersText) {
      additionalContext = `. Additional info: ${answersText}`;
    }
  }

  // Much simpler, direct prompt that works better with qwen3
  const userPrompt = `Create a project plan for: "${goal}"${additionalContext}

Output JSON with this exact structure:
{"category":"academic|coding|fitness|generic","steps":[{"title":"Step name","summary":"What to do","estimatedMinutes":60,"difficulty":"easy|medium|hard","substeps":[{"detail":"Action","estimatedMinutes":15,"output":"Result"}]}]}

Create 4-6 steps. Each step needs 2-4 substeps. Be specific and actionable.`;

  try {
    const response = await fetchWithTimeout(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: 'You are a helpful project planner. Output only valid JSON.' },
          { role: 'user', content: userPrompt }
        ],
        stream: false,
        format: 'json',
        options: {
          temperature: 0.3,  // Lower temperature for more consistent JSON output
          num_predict: 2500  // Allow enough tokens for full response
        }
      }),
    }, AI_TIMEOUT_MS);

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Ollama response received');
    console.log('Content:', data.message?.content?.substring(0, 200) || '(empty)');
    console.log('Has thinking:', !!data.message?.thinking);
    
    // Get content - handle qwen3 thinking mode where content might be empty
    let content = data.message?.content || '';
    
    // If content is empty but we have thinking, try to extract JSON from thinking
    if ((!content || content === '{}' || content === '""') && data.message?.thinking) {
      console.log('Content empty, extracting from thinking field...');
      const thinkingText = data.message.thinking;
      
      // Try to find a complete JSON object with steps
      const jsonMatch = thinkingText.match(/\{[^{}]*"category"[^{}]*"steps"\s*:\s*\[[^\]]*\{[^}]*\}[^\]]*\][^{}]*\}/s);
      if (jsonMatch) {
        content = jsonMatch[0];
        console.log('Extracted JSON from thinking:', content.substring(0, 100));
      } else {
        // Try a simpler pattern
        const simpleMatch = thinkingText.match(/\{\s*"category"\s*:\s*"[^"]+"\s*,\s*"steps"\s*:/);
        if (simpleMatch) {
          // Find the full JSON starting from this match
          const startIdx = thinkingText.indexOf(simpleMatch[0]);
          let depth = 0;
          let endIdx = startIdx;
          for (let i = startIdx; i < thinkingText.length; i++) {
            if (thinkingText[i] === '{') depth++;
            if (thinkingText[i] === '}') depth--;
            if (depth === 0 && thinkingText[i] === '}') {
              endIdx = i + 1;
              break;
            }
          }
          if (endIdx > startIdx) {
            content = thinkingText.substring(startIdx, endIdx);
            console.log('Extracted JSON (method 2):', content.substring(0, 100));
          }
        }
      }
    }
    
    // If still empty, use fallback
    if (!content || content === '{}' || content === '""') {
      console.warn('Empty response from Ollama, using fallback plan');
      return generateLocalPlan(goal, detectCategory(goal));
    }
    
    // Try to parse the response
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      console.error('Failed to parse JSON:', parseError);
      console.log('Content was:', content.substring(0, 500));
      return generateLocalPlan(goal, detectCategory(goal));
    }
    
    // If no steps, use fallback
    if (!parsed.steps || parsed.steps.length === 0) {
      console.warn('No steps in response, using fallback');
      return generateLocalPlan(goal, detectCategory(goal));
    }
    
    // Transform to ScheduledPlan format
    return transformToPlan(goal, parsed);
  } catch (error) {
    console.error('Error generating action plan:', error);
    // Fall back to local generation if Ollama fails
    return generateLocalPlan(goal, detectCategory(goal));
  }
}

/**
 * Transform AI response to ScheduledPlan format
 */
function transformToPlan(goal: string, aiResponse: {
  category?: string;
  steps?: Array<{
    title: string;
    summary?: string;
    estimatedMinutes?: number;
    difficulty?: string;
    substeps?: Array<{
      detail: string;
      estimatedMinutes?: number;
      output?: string;
    }>;
  }>;
}): ScheduledPlan {
  const steps: PlanStep[] = (aiResponse.steps || []).map((step, index) => {
    const substeps: Substep[] = (step.substeps || []).map((sub, subIndex) => ({
      id: generateId(),
      detail: sub.detail,
      estimatedMinutes: sub.estimatedMinutes || 15,
      output: sub.output
    }));

    const totalSubstepTime = substeps.reduce((sum, s) => sum + s.estimatedMinutes, 0);
    
    return {
      id: generateId(),
      title: step.title,
      summary: step.summary || step.title,
      estimatedMinutes: step.estimatedMinutes || totalSubstepTime || 60,
      difficulty: (step.difficulty as 'easy' | 'medium' | 'hard') || 'medium',
      substeps
    };
  });

  const totalMinutes = steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const days = distributeToDays(steps, goal);

  return {
    goal,
    category: aiResponse.category || detectCategory(goal),
    totalEstimatedMinutes: totalMinutes,
    steps,
    days
  };
}

/**
 * Distribute steps across days based on the deadline
 */
function distributeToDays(steps: PlanStep[], goal: string): DayPlan[] {
  const numDays = extractDays(goal) || Math.max(1, Math.ceil(steps.length / 2));
  const days: DayPlan[] = [];
  
  // Distribute steps evenly across days
  const stepsPerDay = Math.ceil(steps.length / numDays);
  
  for (let dayIndex = 1; dayIndex <= numDays; dayIndex++) {
    const startIdx = (dayIndex - 1) * stepsPerDay;
    const daySteps = steps.slice(startIdx, startIdx + stepsPerDay);
    
    if (daySteps.length > 0) {
      // Update step dayIndex
      daySteps.forEach(step => {
        step.dayIndex = dayIndex;
      });
      
      days.push({
        dayIndex,
        stepIds: daySteps.map(s => s.id),
        totalMinutes: daySteps.reduce((sum, s) => sum + s.estimatedMinutes, 0)
      });
    }
  }
  
  return days;
}

/**
 * Detect category from goal text
 */
function detectCategory(goal: string): string {
  const lower = goal.toLowerCase();
  if (/research|paper|study|thesis|essay|article|literature|academic|assignment/i.test(lower)) return 'academic';
  if (/code|app|software|website|api|program|develop|build.*app|feature|react|javascript/i.test(lower)) return 'coding';
  if (/workout|exercise|fitness|health|diet|weight|run|gym|5k|marathon/i.test(lower)) return 'fitness';
  return 'generic';
}

/**
 * Generate a local fallback plan when AI is unavailable
 */
export function generateLocalPlan(goal: string, category: string): ScheduledPlan {
  const templates: Record<string, PlanStep[]> = {
    academic: [
      {
        id: generateId(),
        title: 'Research & Gather Sources',
        summary: 'Find and collect relevant sources for your topic',
        estimatedMinutes: 120,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'Search academic databases', estimatedMinutes: 30, output: 'List of relevant papers' },
          { id: generateId(), detail: 'Read abstracts and select key sources', estimatedMinutes: 45, output: '10-15 core sources' },
          { id: generateId(), detail: 'Take initial notes', estimatedMinutes: 45, output: 'Source notes document' }
        ]
      },
      {
        id: generateId(),
        title: 'Create Outline',
        summary: 'Structure your paper with main sections',
        estimatedMinutes: 60,
        difficulty: 'easy',
        substeps: [
          { id: generateId(), detail: 'Define thesis statement', estimatedMinutes: 15, output: 'Clear thesis' },
          { id: generateId(), detail: 'List main arguments', estimatedMinutes: 20, output: 'Argument structure' },
          { id: generateId(), detail: 'Create section headers', estimatedMinutes: 25, output: 'Complete outline' }
        ]
      },
      {
        id: generateId(),
        title: 'Write First Draft',
        summary: 'Write the initial version of your paper',
        estimatedMinutes: 180,
        difficulty: 'hard',
        substeps: [
          { id: generateId(), detail: 'Write introduction', estimatedMinutes: 30, output: 'Draft introduction' },
          { id: generateId(), detail: 'Write body sections', estimatedMinutes: 120, output: 'Draft body' },
          { id: generateId(), detail: 'Write conclusion', estimatedMinutes: 30, output: 'Complete first draft' }
        ]
      },
      {
        id: generateId(),
        title: 'Revise & Edit',
        summary: 'Refine your paper for clarity and accuracy',
        estimatedMinutes: 90,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'Review for content and flow', estimatedMinutes: 30, output: 'Content edits' },
          { id: generateId(), detail: 'Check citations and references', estimatedMinutes: 30, output: 'Verified citations' },
          { id: generateId(), detail: 'Proofread for grammar', estimatedMinutes: 30, output: 'Final paper' }
        ]
      }
    ],
    coding: [
      {
        id: generateId(),
        title: 'Plan & Design',
        summary: 'Define requirements and architecture',
        estimatedMinutes: 60,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'List features and requirements', estimatedMinutes: 20, output: 'Requirements doc' },
          { id: generateId(), detail: 'Sketch UI/UX design', estimatedMinutes: 20, output: 'Wireframes' },
          { id: generateId(), detail: 'Plan data structures', estimatedMinutes: 20, output: 'Data model' }
        ]
      },
      {
        id: generateId(),
        title: 'Set Up Project',
        summary: 'Initialize project and install dependencies',
        estimatedMinutes: 45,
        difficulty: 'easy',
        substeps: [
          { id: generateId(), detail: 'Create project structure', estimatedMinutes: 15, output: 'Project scaffold' },
          { id: generateId(), detail: 'Install dependencies', estimatedMinutes: 15, output: 'package.json' },
          { id: generateId(), detail: 'Configure dev environment', estimatedMinutes: 15, output: 'Working setup' }
        ]
      },
      {
        id: generateId(),
        title: 'Implement Core Features',
        summary: 'Build the main functionality',
        estimatedMinutes: 180,
        difficulty: 'hard',
        substeps: [
          { id: generateId(), detail: 'Build basic components', estimatedMinutes: 60, output: 'Core components' },
          { id: generateId(), detail: 'Implement business logic', estimatedMinutes: 60, output: 'Working logic' },
          { id: generateId(), detail: 'Connect data flow', estimatedMinutes: 60, output: 'Integrated app' }
        ]
      },
      {
        id: generateId(),
        title: 'Test & Deploy',
        summary: 'Ensure quality and ship',
        estimatedMinutes: 90,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'Write tests', estimatedMinutes: 30, output: 'Test suite' },
          { id: generateId(), detail: 'Fix bugs', estimatedMinutes: 30, output: 'Stable app' },
          { id: generateId(), detail: 'Deploy to production', estimatedMinutes: 30, output: 'Live app' }
        ]
      }
    ],
    fitness: [
      {
        id: generateId(),
        title: 'Assessment & Goal Setting',
        summary: 'Evaluate current fitness and set targets',
        estimatedMinutes: 30,
        difficulty: 'easy',
        substeps: [
          { id: generateId(), detail: 'Assess current fitness level', estimatedMinutes: 10, output: 'Baseline metrics' },
          { id: generateId(), detail: 'Set specific targets', estimatedMinutes: 10, output: 'SMART goals' },
          { id: generateId(), detail: 'Plan schedule', estimatedMinutes: 10, output: 'Training calendar' }
        ]
      },
      {
        id: generateId(),
        title: 'Build Foundation',
        summary: 'Start with basic training',
        estimatedMinutes: 45,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'Start with easy workouts', estimatedMinutes: 20, output: 'Initial endurance' },
          { id: generateId(), detail: 'Practice proper form', estimatedMinutes: 15, output: 'Correct technique' },
          { id: generateId(), detail: 'Establish routine', estimatedMinutes: 10, output: 'Workout habit' }
        ]
      },
      {
        id: generateId(),
        title: 'Progressive Training',
        summary: 'Gradually increase intensity',
        estimatedMinutes: 60,
        difficulty: 'hard',
        substeps: [
          { id: generateId(), detail: 'Increase duration/intensity', estimatedMinutes: 30, output: 'Improved capacity' },
          { id: generateId(), detail: 'Add variety to workouts', estimatedMinutes: 20, output: 'Balanced training' },
          { id: generateId(), detail: 'Track progress', estimatedMinutes: 10, output: 'Progress log' }
        ]
      }
    ],
    generic: [
      {
        id: generateId(),
        title: 'Research & Planning',
        summary: 'Understand requirements and create a plan',
        estimatedMinutes: 60,
        difficulty: 'easy',
        substeps: [
          { id: generateId(), detail: 'Research the topic', estimatedMinutes: 30, output: 'Research notes' },
          { id: generateId(), detail: 'Create action plan', estimatedMinutes: 30, output: 'Detailed plan' }
        ]
      },
      {
        id: generateId(),
        title: 'Execution',
        summary: 'Work on the main tasks',
        estimatedMinutes: 120,
        difficulty: 'medium',
        substeps: [
          { id: generateId(), detail: 'Complete primary tasks', estimatedMinutes: 60, output: 'Main work done' },
          { id: generateId(), detail: 'Complete secondary tasks', estimatedMinutes: 60, output: 'Additional work' }
        ]
      },
      {
        id: generateId(),
        title: 'Review & Finalize',
        summary: 'Check work and complete',
        estimatedMinutes: 45,
        difficulty: 'easy',
        substeps: [
          { id: generateId(), detail: 'Review all work', estimatedMinutes: 30, output: 'Reviewed output' },
          { id: generateId(), detail: 'Make final adjustments', estimatedMinutes: 15, output: 'Final result' }
        ]
      }
    ]
  };

  const steps = templates[category] || templates.generic;
  const totalMinutes = steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);
  const days = distributeToDays(steps, goal);

  return {
    goal,
    category,
    totalEstimatedMinutes: totalMinutes,
    steps,
    days
  };
}
