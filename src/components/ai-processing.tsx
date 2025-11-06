import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { useEffect, useState } from "react";

interface AIProcessingProps {
  onComplete: () => void;
}

export function AIProcessing({ onComplete }: AIProcessingProps) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    "🔍 Analyzing project scope and complexity...",
    "📚 Identifying academic requirements...",
    "⚡ Optimizing workflow for 2-hour daily sessions...",
    "📅 Calculating realistic timeline...",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + 2;
        if (newProgress >= 100) {
          setTimeout(onComplete, 500);
          return 100;
        }
        return newProgress;
      });
    }, 100);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(stepTimer);
    };
  }, [onComplete]);

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-lg font-semibold text-[#1E293B]">AI ANALYSIS IN PROGRESS</h1>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
      </div>

      {/* Project Info */}
      <div className="space-y-2">
        <p className="font-medium text-[#1E293B]">Project: Academic Research Paper</p>
        <p className="text-[#64748B]">Sustainable Urban Development</p>
      </div>

      {/* AI Engine Card */}
      <Card className="p-6 bg-white border-[#E2E8F0] rounded-xl shadow-sm space-y-6">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="text-2xl">🧠</span>
            <h2 className="text-lg font-semibold text-[#1E293B]">AI ENGINE ACTIVATED</h2>
          </div>

          <div className="space-y-4">
            {steps.map((step, index) => (
              <div 
                key={index}
                className={`text-left p-3 rounded-lg transition-all duration-300 ${
                  index === currentStep 
                    ? 'bg-[#2563EB]/10 text-[#2563EB] font-medium' 
                    : index < currentStep 
                      ? 'text-[#10B981]' 
                      : 'text-[#64748B]'
                }`}
              >
                {step}
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-sm text-[#64748B] mb-3">
              Estimated completion: {Math.max(1, Math.ceil((100 - progress) / 10))} seconds
            </p>
            <div className="space-y-2">
              <Progress value={progress} className="w-full h-3" />
              <p className="text-sm font-medium text-[#2563EB]">{progress}%</p>
            </div>
          </div>
        </div>
      </Card>

      {/* AI Insights */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">AI INSIGHTS DETECTED:</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-[#2563EB] mt-1">•</span>
              <span className="text-[#1E293B]">Complex academic project requiring phased approach</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#2563EB] mt-1">•</span>
              <span className="text-[#1E293B]">Literature review phase critical for foundation</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#2563EB] mt-1">•</span>
              <span className="text-[#1E293B]">Buffer time needed for peer review</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#2563EB] mt-1">•</span>
              <span className="text-[#1E293B]">Resource allocation optimal for stated constraints</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}