import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

interface DashboardProps {
  onCreateProject: () => void;
  onOpenBookingAgent?: () => void;
}

export function Dashboard({ onCreateProject, onOpenBookingAgent }: DashboardProps) {
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-[#1E293B]">STEPWISE AI PRO</h1>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
        <p className="text-[#1E293B] font-medium">Welcome back, Dr. Anderson</p>
        <p className="text-[#64748B]">Ready to optimize your workflow?</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-[37px] shadow-sm">
          <div className="text-2xl mb-2">📊</div>
          <div className="text-sm font-medium text-[#64748B]">Analytics</div>
          <div className="text-lg font-semibold text-[#1E293B]">12 Projects</div>
        </Card>
        <Card className="text-center bg-white border-[#E2E8F0] rounded-[37px] shadow-sm pt-[16px] pr-[16px] pb-[16px] pl-[7px]">
          <div className="text-2xl mb-2">⚡</div>
          <div className="text-sm font-medium text-[#64748B]">Efficiency</div>
          <div className="text-lg font-semibold text-[#1E293B]">87%</div>
        </Card>
        <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-[37px] shadow-sm">
          <div className="text-2xl mb-2">🎯</div>
          <div className="text-sm font-medium text-[#64748B]">Progress</div>
          <div className="text-lg font-semibold text-[#1E293B]">64%</div>
        </Card>
      </div>

      {/* Recent Projects */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1E293B]">RECENT PROJECTS</h2>
        <Card className="p-5 bg-white border-[#E2E8F0] rounded-[37px] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">🔬</span>
              <div>
                <div className="font-medium text-[#1E293B]">Research Paper - Biology</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-[#059669] text-[14px]">78% Complete</div>
              <Progress value={78} className="w-16 h-2 mt-1" />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">💼</span>
              <div>
                <div className="font-medium text-[#1E293B]">Quarterly Report - Marketing</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-[#7C3AED]">45% Complete</div>
              <Progress value={45} className="w-16 h-2 mt-1" />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">🏠</span>
              <div>
                <div className="font-medium text-[#1E293B]">Home Organization Project</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-[#10B981]">92% Complete</div>
              <Progress value={92} className="w-16 h-2 mt-1" />
            </div>
          </div>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button 
          onClick={onCreateProject}
          className="w-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white py-4 rounded-xl font-medium text-base"
        >
          ➕ CREATE NEW PROJECT ANALYSIS
        </Button>
        {onOpenBookingAgent && (
          <Button 
            onClick={onOpenBookingAgent}
            className="w-full bg-[#7C3AED] hover:bg-[#6d28d9] text-white py-4 rounded-xl font-medium text-base"
          >
            📞 BOOKING CONFIRMATION AGENT
          </Button>
        )}
      </div>
    </div>
  );
}