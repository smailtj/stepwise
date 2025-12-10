import { Card } from "./ui/card";
import { useEffect, useState } from "react";
import { generateActionPlan, generateLocalPlan } from "../lib/ai-service";
import type { ScheduledPlan } from "../types/action-plan";

interface AIProcessingProps {
  goal: string;
  onComplete: (plan: ScheduledPlan) => void;
}

export function AIProcessing({ goal, onComplete }: AIProcessingProps) {
  const [status, setStatus] = useState("Initializing AI...");

  useEffect(() => {
    let active = true;

    async function runAI() {
      try {
        setStatus("Connecting to local model...");
        // 1. Try to generate using the AI service (which uses Ollama)
        const plan = await generateActionPlan(goal);
        
        if (active) {
          setStatus("Finalizing plan...");
          setTimeout(() => onComplete(plan), 1000);
        }
      } catch (error) {
        console.error("AI Error:", error);
        if (active) {
            setStatus("Falling back to local template...");
            // 2. Fallback to template if Ollama fails/isn't running
            const fallbackPlan = generateLocalPlan(goal, "generic");
            setTimeout(() => onComplete(fallbackPlan), 1500);
        }
      }
    }

    if (goal) {
        runAI();
    }

    return () => { active = false; };
  }, [goal, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-ios-bg space-y-5 px-4">
      <div className="text-center space-y-2">
        <p className="text-ios-label font-semibold text-lg">
          Generating Roadmap
        </p>
        <p className="text-xs text-ios-muted">{status}</p>
      </div>

      <Card className="w-full max-w-sm p-5 space-y-4 shadow-md rounded-2xl flex justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-[#007AFF] border-t-transparent rounded-full" />
      </Card>
      
      <p className="text-xs text-ios-muted text-center max-w-xs opacity-70">
        Make sure "ollama serve" is running locally
      </p>
    </div>
  );
}