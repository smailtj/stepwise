// src/components/dashboard.tsx - UPDATED
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

type ProjectRow = {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  status?: string;
  progress?: number; // Added progress for each project
};

interface DashboardProps {
  onCreateProject: () => void;
  onOpenProject?: (name?: string) => void;
  onViewProgress?: () => void;
  projects?: ProjectRow[];
  overallProgress?: number; // Added overall progress prop
}

export function Dashboard({ 
  onCreateProject, 
  onOpenProject, 
  onViewProgress, 
  projects,
  overallProgress = 0 
}: DashboardProps) {
  return (
    <div className="ios-screen space-y-5">
      <div className="ios-nav">
        <div className="ios-nav-small">StepWise</div>
        <div className="ios-nav-title">AI Workspace</div>
      </div>

      {/* Overall Progress */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[rgba(10,132,255,0.12)] flex items-center justify-center text-2xl">
            🎯
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ios-label">Overall Progress</p>
            <p className="text-xs text-ios-muted">
              Across all projects and tasks
            </p>
          </div>
          <div className="text-lg font-bold text-ios-label">{overallProgress}%</div>
        </div>
        <Progress value={overallProgress} className="h-2" />
        <p className="text-xs text-ios-muted">
          {overallProgress}% of all steps completed or skipped
        </p>
      </Card>

      {/* Recent projects */}
      <div className="space-y-3">
        <h2 className="ios-section-title">Recent projects</h2>
        <div className="ios-list">
          {(projects ?? []).length > 0 ? (
            projects!.map((p) => (
              <div className="ios-list-row" key={p.id}>
                <div className="flex items-center gap-3">
                  <span className="text-lg">📁</span>
                  <div className="flex-1">
                    <p className="text-ios-label text-sm">{p.title}</p>
                    <p className="text-ios-muted text-xs">{p.subtitle}</p>
                    {p.progress !== undefined && (
                      <div className="mt-1">
                        <Progress value={p.progress} className="h-1" />
                        <p className="text-xs text-ios-muted mt-1">{p.progress}% complete</p>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProject?.(p.title)}
                  className="text-ios-primary text-xs font-medium"
                >
                  Open
                </button>
              </div>
            ))
          ) : (
            <>
              <div className="ios-list-row">
                <div className="flex items-center gap-3">
                  <span className="text-lg">🔬</span>
                  <div>
                    <p className="text-ios-label text-sm">Research Paper – Biology</p>
                    <p className="text-ios-muted text-xs">Last edited 2h ago</p>
                    <div className="mt-1">
                      <Progress value={50} className="h-1" />
                      <p className="text-xs text-ios-muted mt-1">50% complete</p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProject?.("Research Paper – Biology")}
                  className="text-ios-primary text-xs font-medium"
                >
                  Open
                </button>
              </div>
              <div className="ios-list-row">
                <div className="flex items-center gap-3">
                  <span className="text-lg">📦</span>
                  <div>
                    <p className="text-ios-label text-sm">Product GTM Plan</p>
                    <p className="text-ios-muted text-xs">4 tasks due</p>
                    <div className="mt-1">
                      <Progress value={30} className="h-1" />
                      <p className="text-xs text-ios-muted mt-1">30% complete</p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProject?.("Product GTM Plan")}
                  className="text-ios-primary text-xs font-medium"
                >
                  Open
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <Button className="w-full justify-center" onClick={onCreateProject}>
          + New project
        </Button>
        
        {onViewProgress && (
          <Button 
            variant="secondary" 
            className="w-full justify-center"
            onClick={onViewProgress}
          >
            View Detailed Analytics
          </Button>
        )}
      </div>

      {/* Removed Workspace Utilization Card */}
    </div>
  );
}