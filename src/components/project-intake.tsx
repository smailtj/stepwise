import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { useState } from "react";

interface ProjectIntakeProps {
  onGenerateRoadmap: (description: string) => void; // Updated to accept string
  onBack: () => void;
  initialProject?: {
    id?: string;
    title?: string;
    description?: string;
  };
  onSave?: (project: { id?: string; title: string; description?: string }) => void;
}

export function ProjectIntake({
  onGenerateRoadmap,
  onBack,
  initialProject,
  onSave,
}: ProjectIntakeProps) {
  const [projectType, setProjectType] = useState(initialProject?.title ?? "Academic");
  const [priority, setPriority] = useState("High");
  const [timeline, setTimeline] = useState("4-6 weeks");
  const [description, setDescription] = useState(
    initialProject?.description ??
      "Develop comprehensive literature review and research paper covering 15 pages, academic sources, and APA formatting compliance."
  );

  return (
    <div className="ios-screen h-screen flex flex-col bg-[#f3f4f6]">
      <div className="p-4">
        <div className="ios-nav flex items-center gap-3">
          <button onClick={onBack} className="text-ios-primary text-sm">
            ← Back
          </button>
          <div>
            <p className="ios-nav-small uppercase tracking-wide text-[0.6rem] text-slate-400">
              Project intake
            </p>
            <p className="ios-nav-title text-base font-semibold">Describe your work</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-4 p-4 pt-0 min-h-0">
        <Card className="flex-1 bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 flex flex-col gap-4 min-h-0">
            <div>
              <p className="text-xs text-ios-muted mb-1">Project type</p>
              <Select value={projectType} onValueChange={setProjectType}>
                <SelectTrigger className="ios-input bg-white">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Academic">Academic</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Technical">Technical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <p className="text-xs text-ios-muted mb-1">Priority</p>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="ios-input bg-white">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <p className="text-xs text-ios-muted mb-1">Timeline</p>
                <Select value={timeline} onValueChange={setTimeline}>
                  <SelectTrigger className="ios-input bg-white">
                    <SelectValue placeholder="Select timeline" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1-2 weeks">1–2 weeks</SelectItem>
                    <SelectItem value="4-6 weeks">4–6 weeks</SelectItem>
                    <SelectItem value="8+ weeks">8+ weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex flex-col">
              <p className="text-xs text-ios-muted mb-1">What should the AI produce?</p>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none"
                style={{ minHeight: "320px" }}
              />
            </div>
          </div>
        </Card>

        <Button
          className="w-full justify-center"
          onClick={() => {
            const project = {
              id: initialProject?.id,
              title: projectType,
              description,
            };
            onSave?.(project);
            // Pass the description to the parent component
            onGenerateRoadmap(description);
          }}
        >
          Generate AI plan
        </Button>
      </div>
    </div>
  );
}