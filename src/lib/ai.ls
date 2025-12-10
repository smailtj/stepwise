// src/lib/ai.ts

export interface RoadmapData {
  summary: string;
  phases: {
    phase: string;
    duration: string;
    steps: { day: string; task: string }[];
  }[];
}

export async function generateRoadmap(goal: string): Promise<RoadmapData> {
  const OLLAMA_URL = 'http://localhost:11434/api/chat';
  
  // This prompt forces the AI to reply with JSON only
  const systemPrompt = `You are a project manager. Create a roadmap for the user's goal.
  Output strictly valid JSON (no markdown, no text before/after).
  Format:
  {
    "summary": "1 sentence overview",
    "phases": [
      {
        "phase": "Phase Name",
        "duration": "Duration",
        "steps": [
          { "day": "Day 1", "task": "Task details" }
        ]
      }
    ]
  }`;

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3-vl:2b', // Make sure this matches your installed model
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Goal: ${goal}` }
        ],
        stream: false,
        format: 'json'
      }),
    });

    const data = await response.json();
    return JSON.parse(data.message.content);
  } catch (error) {
    console.error("AI Connection Error:", error);
    throw error;
  }
}