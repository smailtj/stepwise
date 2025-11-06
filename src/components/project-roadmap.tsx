import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";

interface ProjectRoadmapProps {
  onImplementPlan: () => void;
  onBack: () => void;
}

export function ProjectRoadmap({ onImplementPlan, onBack }: ProjectRoadmapProps) {
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <button 
          onClick={onBack}
          className="text-[#2563EB] mb-2 flex items-center gap-2"
        >
          ← Back
        </button>
        <h1 className="text-lg font-semibold text-[#1E293B]">AI-GENERATED PROJECT ROADMAP</h1>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
      </div>

      {/* Project Summary */}
      <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
        <div className="space-y-2">
          <h2 className="font-semibold text-[#1E293B]">Project: Academic Research Paper (15 pages)</h2>
          <div className="flex gap-4 text-sm">
            <span className="text-[#64748B]">Timeline: 4 weeks</span>
            <span className="text-[#64748B]">Daily: 2 hours</span>
            <Badge className="bg-[#2563EB]/10 text-[#2563EB] hover:bg-[#2563EB]/20">High Priority</Badge>
          </div>
        </div>
      </Card>

      {/* Phase 1 */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">PHASE 1: RESEARCH & PLANNING (Week 1)</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#10B981] rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
            <span className="text-sm text-[#1E293B]">Day 1-2: Topic refinement & thesis development</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#10B981] rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
            <span className="text-sm text-[#1E293B]">Day 3-5: Literature search (20+ sources)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#10B981] rounded-full flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
            <span className="text-sm text-[#1E293B]">Day 6-7: Outline creation & resource organization</span>
          </div>
        </Card>
      </div>

      {/* Phase 2 */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">PHASE 2: DRAFT DEVELOPMENT (Week 2-3)</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#1E293B]">Day 8-10: Introduction & literature review</span>
              <Progress value={75} className="w-16 h-2" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#64748B]">Day 11-14: Methodology & analysis sections</span>
              <Progress value={40} className="w-16 h-2" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#64748B]">Day 15-18: Findings & conclusion</span>
              <Progress value={0} className="w-16 h-2" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#64748B]">Day 19-21: Revision & peer feedback</span>
              <Progress value={0} className="w-16 h-2" />
            </div>
          </div>
        </Card>
      </div>

      {/* Phase 3 */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">PHASE 3: FINALIZATION (Week 4)</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#E2E8F0] rounded-full"></div>
            <span className="text-sm text-[#64748B]">Day 22-24: APA formatting & citations</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#E2E8F0] rounded-full"></div>
            <span className="text-sm text-[#64748B]">Day 25-26: Final proofreading & editing</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-[#E2E8F0] rounded-full"></div>
            <span className="text-sm text-[#64748B]">Day 27: Submission preparation</span>
          </div>
        </Card>
      </div>

      {/* Project Health */}
      <Card className="p-4 bg-gradient-to-r from-[#10B981]/10 to-[#059669]/10 border-[#10B981]/20 rounded-xl">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#1E293B]">PROJECT HEALTH:</span>
            <Badge className="bg-[#10B981] text-white">Optimal</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#1E293B]">RISK LEVEL:</span>
            <Badge className="bg-[#10B981] text-white">Low</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#1E293B]">ESTIMATED SUCCESS PROBABILITY:</span>
            <span className="font-semibold text-[#10B981]">92%</span>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button 
          onClick={onImplementPlan}
          className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white py-4 rounded-xl font-medium"
        >
          🎯 IMPLEMENT PLAN
        </Button>
        <div className="flex gap-3">
          <Button 
            variant="outline"
            className="flex-1 border-[#E2E8F0] text-[#64748B] py-3 rounded-xl font-medium"
          >
            ✏️ EDIT
          </Button>
          <Button 
            variant="outline"
            className="flex-1 border-[#E2E8F0] text-[#64748B] py-3 rounded-xl font-medium"
          >
            📤 EXPORT
          </Button>
        </div>
      </div>
    </div>
  );
}