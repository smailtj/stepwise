// src/components/OnboardingScreen.tsx
import { Button } from "./ui/button";
import { useState } from "react";

interface OnboardingScreenProps {
  onComplete: () => void;
}

const steps = [
  {
    title: "Define Your Project",
    description: "Tell AI about your academic paper, business plan, or research project",
    icon: "📝",
  },
  {
    title: "AI Breaks It Down",
    description: "Get a step-by-step roadmap with realistic timelines",
    icon: "🧩",
  },
  {
    title: "Focus Sessions",
    description: "Work in timed sessions with progress tracking",
    icon: "⏱️",
  },
  {
    title: "Track Progress",
    description: "Monitor completion and adjust as needed",
    icon: "📊",
  },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="ios-screen space-y-6 p-6">
      <div className="ios-nav flex items-center justify-between">
        <button onClick={handleSkip} className="text-ios-primary text-sm">
          Skip
        </button>
        <div className="text-center">
          <p className="ios-nav-small">Onboarding</p>
          <p className="ios-nav-title text-base">{currentStep + 1} of {steps.length}</p>
        </div>
        <div className="w-10"></div> {/* Spacer for balance */}
      </div>

      <div className="flex-1 space-y-8">
        <div className="text-center space-y-4">
          <div className="h-24 w-24 rounded-full bg-[rgba(10,132,255,0.12)] flex items-center justify-center text-5xl mx-auto">
            {steps[currentStep].icon}
          </div>
          <h2 className="text-xl font-bold text-ios-label">
            {steps[currentStep].title}
          </h2>
          <p className="text-ios-muted text-sm px-4">
            {steps[currentStep].description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-center gap-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? "w-8 bg-ios-primary"
                    : index < currentStep
                    ? "w-4 bg-green-500"
                    : "w-2 bg-[rgba(60,60,67,0.12)]"
                }`}
              />
            ))}
          </div>

          <div className="space-y-3">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  index === currentStep
                    ? "bg-[rgba(10,132,255,0.08)] border border-[rgba(10,132,255,0.2)]"
                    : "opacity-50"
                }`}
              >
                <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-lg">
                  {step.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-ios-label">{step.title}</p>
                  <p className="text-xs text-ios-muted">{step.description}</p>
                </div>
                {index < currentStep && (
                  <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center text-xs text-white">
                    ✓
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Button className="w-full justify-center" onClick={handleNext}>
        {currentStep < steps.length - 1 ? "Continue" : "Get Started"}
      </Button>
    </div>
  );
}