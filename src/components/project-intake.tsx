import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { useState } from "react";

interface ProjectIntakeProps {
  onGenerateRoadmap: () => void;
  onBack: () => void;
}

export function ProjectIntake({ onGenerateRoadmap, onBack }: ProjectIntakeProps) {
  const [projectType, setProjectType] = useState("Academic");
  const [priority, setPriority] = useState("High");
  const [timeline, setTimeline] = useState("4-6 weeks");
  const [description, setDescription] = useState(
    "Develop comprehensive literature review and research paper on sustainable urban development for Environmental Studies 401, requiring 15 pages, academic sources, and APA formatting compliance."
  );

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
        <h1 className="text-lg font-semibold text-[#1E293B]">PROJECT INTAKE FORM</h1>
        <p className="text-sm text-[#64748B]">AI WORKFLOW OPTIMIZATION</p>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
      </div>

      {/* Selection Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <div className="text-center">
            <div className="text-lg mb-2">📁</div>
            <div className="text-xs font-medium text-[#64748B] mb-2">Project Type</div>
            <Select value={projectType} onValueChange={setProjectType}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Academic">Academic</SelectItem>
                <SelectItem value="Business">Business</SelectItem>
                <SelectItem value="Personal">Personal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <div className="text-center">
            <div className="text-lg mb-2">⚡</div>
            <div className="text-xs font-medium text-[#64748B] mb-2">Priority</div>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <div className="text-center">
            <div className="text-lg mb-2">📅</div>
            <div className="text-xs font-medium text-[#64748B] mb-2">Timeline</div>
            <Select value={timeline} onValueChange={setTimeline}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1-2 weeks">1-2 weeks</SelectItem>
                <SelectItem value="4-6 weeks">4-6 weeks</SelectItem>
                <SelectItem value="2-3 months">2-3 months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>
      </div>

      {/* Main Objective */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">MAIN OBJECTIVE DESCRIPTION</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[120px] border-0 resize-none text-sm p-0 focus-visible:ring-0"
            placeholder="Describe your project objective..."
          />
          <div className="text-xs text-[#64748B] mt-2">Character count: {description.length}/500</div>
        </Card>
      </div>

      {/* Success Criteria */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">SUCCESS CRITERIA</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-[#10B981] mt-1">•</span>
              <span className="text-[#1E293B]">15-page paper with proper structure</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#10B981] mt-1">•</span>
              <span className="text-[#1E293B]">Minimum 20 academic sources</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#10B981] mt-1">•</span>
              <span className="text-[#1E293B]">APA 7th edition formatting</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#10B981] mt-1">•</span>
              <span className="text-[#1E293B]">Submission by December 10, 2024</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Resource Constraints */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">RESOURCE CONSTRAINTS</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
          <p className="text-sm text-[#1E293B]">
            Available: 2 hours daily, Access to university library databases, Reference management software
          </p>
        </Card>
      </div>

      {/* AI Status */}
      <Card className="p-4 bg-gradient-to-r from-[#2563EB]/10 to-[#7C3AED]/10 border-[#2563EB]/20 rounded-xl">
        <div className="flex items-center gap-3">
          <span className="text-xl">🔍</span>
          <div>
            <div className="font-medium text-[#1E293B]">AI ANALYSIS STATUS: Ready to process</div>
            <div className="text-sm text-[#64748B]">complex academic requirements and generate phased plan</div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button 
          onClick={onGenerateRoadmap}
          className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white py-4 rounded-xl font-medium"
        >
          📊 GENERATE PROJECT ROADMAP
        </Button>
        <Button 
          variant="outline"
          className="w-full border-[#E2E8F0] text-[#64748B] py-4 rounded-xl font-medium"
        >
          ⚙️ ADVANCED OPTIONS
        </Button>
      </div>
    </div>
  );
}