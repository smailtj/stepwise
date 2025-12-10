import { useState } from "react";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { OnboardingScreen } from "./components/OnboardingScreen";
import { Dashboard } from "./components/dashboard";
import { ProjectIntake } from "./components/project-intake";
import { AIProcessing } from "./components/ai-processing";
import { ProjectRoadmap } from "./components/project-roadmap";
import { FocusSession } from "./components/focus-session";
import { AITaskBreakdown } from "./components/ai-task-breakdown";
import { StepSelectionScreen } from "./components/StepSelectionScreen";
import type { ScheduledPlan } from "./types/action-plan";

type StepStatus = 'completed' | 'skipped' | 'postponed' | 'not-started';

type Project = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  status?: string;
  plan?: ScheduledPlan;
};

type Screen = "welcome" | "onboarding" | "dashboard" | "intake" | "processing" | "roadmap" | "session" | "task-breakdown" | "step-selection";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("welcome");
  const [projects, setProjects] = useState<Project[]>([]);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepStatuses, setStepStatuses] = useState<Record<string, StepStatus[]>>({});
  
  // New state to bridge Intake -> Processing -> Roadmap
  const [pendingGoal, setPendingGoal] = useState("");

  const renderScreen = () => {
    switch (currentScreen) {
      case "welcome":
        return (
          <WelcomeScreen
            onSignup={() => setCurrentScreen("onboarding")}
          />
        );
      case "onboarding":
        return (
          <OnboardingScreen
            onComplete={() => setCurrentScreen("dashboard")}
          />
        );
      case "dashboard":
        return (
          <Dashboard
            onCreateProject={() => {
              setEditingProject(null);
              setCurrentScreen("task-breakdown");
            }}
            onOpenProject={(name) => {
              const p = projects.find((x) => x.title === name) ?? null;
              setSelectedProject(p);
              setCurrentScreen("step-selection");
            }}
            projects={projects}
          />
        );
      case "task-breakdown":
        return (
          <AITaskBreakdown
            onBack={() => setCurrentScreen("dashboard")}
            onContinueToRoadmap={(taskDescription, plan) => {
              const newProject: Project = {
                id: `p${projects.length + 1}`,
                title: plan.goal.length > 50 ? plan.goal.substring(0, 47) + "..." : plan.goal,
                subtitle: `${plan.steps.length} steps • ${plan.category}`,
                description: taskDescription,
                status: "open",
                plan: plan,
              };
              setSelectedProject(newProject);
              setProjects((prev) => [...prev, newProject]);
              setCurrentScreen("step-selection");
            }}
          />
        );
      case "intake":
        return (
          <ProjectIntake
            onGenerateRoadmap={(description) => {
              // 1. Capture the description
              setPendingGoal(description);
              // 2. Move to processing
              setCurrentScreen("processing");
            }}
            onBack={() => setCurrentScreen("dashboard")}
            initialProject={editingProject ?? undefined}
            onSave={(p) => {
               // We handle saving primarily in the processing complete step now, 
               // but we can keep this for manual saves if needed.
            }}
          />
        );
      case "processing":
        return (
          <AIProcessing 
            goal={pendingGoal}
            onComplete={(generatedPlan) => {
              // 3. Create the full project with the plan
              const newProject: Project = {
                id: editingProject?.id ?? `p${Date.now()}`,
                title: generatedPlan.category.charAt(0).toUpperCase() + generatedPlan.category.slice(1) + " Project",
                subtitle: `${generatedPlan.steps.length} steps`,
                description: pendingGoal,
                status: "open",
                plan: generatedPlan
              };

              // 4. Save/Update project list
              if (editingProject) {
                 setProjects(prev => prev.map(p => p.id === editingProject.id ? newProject : p));
              } else {
                 setProjects(prev => [newProject, ...prev]);
              }
              
              // 5. Select and view
              setSelectedProject(newProject);
              setCurrentScreen("step-selection");
            }} 
          />
        );
      case "roadmap":
        return (
          <ProjectRoadmap
            onImplementPlan={() => setCurrentScreen("session")}
            onBack={() => setCurrentScreen("dashboard")}
            onEditPlan={() => {
              // Go back to AI task breakdown to regenerate
              setCurrentScreen("task-breakdown");
            }}
            onStartStep={(stepIndex) => {
              setCurrentStepIndex(stepIndex);
              setCurrentScreen("session");
            }}
            onMarkStepDone={(stepIndex) => {
              // Update the step status in the project
              if (selectedProject?.plan) {
                const currentStatuses = stepStatuses[selectedProject.id] || 
                  selectedProject.plan.steps.map(() => 'not-started' as StepStatus);
                const updatedStepStatuses = [...currentStatuses];
                updatedStepStatuses[stepIndex] = 'completed';
                setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStepStatuses }));
              }
            }}
            onOpenStepSelection={() => setCurrentScreen("step-selection")}
            onSkipStep={(stepIndex) => {
              // Update the step status to skipped
              if (selectedProject?.plan) {
                const currentStatuses = stepStatuses[selectedProject.id] || 
                  selectedProject.plan.steps.map(() => 'not-started' as StepStatus);
                const updatedStepStatuses = [...currentStatuses];
                updatedStepStatuses[stepIndex] = 'skipped';
                setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStepStatuses }));
              }
            }}
            stepStatuses={selectedProject?.plan ? (stepStatuses[selectedProject.id] || selectedProject.plan.steps.map(() => 'not-started' as StepStatus)) : []}
            project={selectedProject ?? undefined}
          />
        );
      case "session":
        const currentStep = selectedProject?.plan?.steps[currentStepIndex];
        return (
          <FocusSession
            onBack={() => setCurrentScreen("step-selection")}
            onComplete={() => {
              // Mark step as completed
              if (selectedProject?.plan) {
                const currentStatuses = stepStatuses[selectedProject.id] || 
                  selectedProject.plan.steps.map(() => 'not-started' as StepStatus);
                const updatedStepStatuses = [...currentStatuses];
                updatedStepStatuses[currentStepIndex] = 'completed';
                setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStepStatuses }));
              }
              setCurrentScreen("step-selection");
            }}
            onEditPlan={() => {
              // Go to AI Task Breakdown to regenerate/edit the plan
              setCurrentScreen("task-breakdown");
            }}
            onGiveUp={(reason, status) => {
              console.log(`Step ${currentStepIndex} ${status}: ${reason}`);
              // Mark as postponed if giving up
              if (selectedProject && selectedProject.plan) {
                // Initialize array with correct length if needed
                const currentStatuses = stepStatuses[selectedProject.id] || 
                  selectedProject.plan.steps.map(() => 'not-started' as StepStatus);
                const updatedStatuses = [...currentStatuses];
                updatedStatuses[currentStepIndex] = status; // Use the status passed (postponed)
                setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStatuses }));
              }
            }}
            plan={selectedProject?.plan}
            currentStepIndex={currentStepIndex}
            task={currentStep ? {
              title: currentStep.title,
              aiBreakdown: currentStep.substeps.map(s => s.detail),
              currentStepIndex: currentStepIndex
            } : undefined}
            taskComplexity={
              currentStep?.difficulty === 'easy' ? 'simple' :
              currentStep?.difficulty === 'hard' ? 'complex' : 'moderate'
            }
          />
        );
      case "step-selection":
        if (!selectedProject?.plan) {
          return <Dashboard onCreateProject={() => setCurrentScreen("task-breakdown")} />;
        }
        return (
          <StepSelectionScreen
            plan={selectedProject.plan}
            projectTitle={selectedProject.title}
            stepStatuses={stepStatuses[selectedProject.id] || selectedProject.plan.steps.map(() => 'not-started')}
            onStartStep={(stepIndex) => {
              setCurrentStepIndex(stepIndex);
              setCurrentScreen("session");
            }}
            onSkipStep={(stepIndex) => {
              const updatedStatuses = [...(stepStatuses[selectedProject.id] || selectedProject.plan!.steps.map(() => 'not-started' as StepStatus))];
              updatedStatuses[stepIndex] = 'skipped';
              setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStatuses }));
            }}
            onMarkDone={(stepIndex) => {
              const updatedStatuses = [...(stepStatuses[selectedProject.id] || selectedProject.plan!.steps.map(() => 'not-started' as StepStatus))];
              updatedStatuses[stepIndex] = 'completed';
              setStepStatuses(prev => ({ ...prev, [selectedProject.id]: updatedStatuses }));
            }}
            onBack={() => setCurrentScreen("dashboard")}
            onEditPlan={() => setCurrentScreen("task-breakdown")}
          />
        );
      default:
        return (
          <Dashboard
            onCreateProject={() => setCurrentScreen("intake")}
          />
        );
    }
  };

  return (
    <div className="ios-shell">
      <div className="ios-device">{renderScreen()}</div>
    </div>
  );
}