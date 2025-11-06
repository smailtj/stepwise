import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { useState, useEffect } from "react";

interface FocusSessionProps {
  onBack: () => void;
}

export function FocusSession({ onBack }: FocusSessionProps) {
  const [timeRemaining, setTimeRemaining] = useState(2700); // 45 minutes in seconds
  const [sessionProgress, setSessionProgress] = useState(65);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => prev - 1);
        setSessionProgress((prev) => Math.min(100, prev + 0.01));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalSessionTime = 7200; // 2 hours in seconds
  const timeElapsed = totalSessionTime - timeRemaining;
  const overallProgress = (timeElapsed / totalSessionTime) * 100;

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen">
      {/* Header */}
      <div className="space-y-2">
        <button 
          onClick={onBack}
          className="text-[#2563EB] mb-2 flex items-center gap-2"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-lg font-semibold text-[#1E293B]">FOCUS SESSION EXECUTION</h1>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
      </div>

      {/* Session Info */}
      <div className="space-y-2">
        <p className="font-medium text-[#1E293B]">CURRENT TASK: Literature Search - Phase 1</p>
        <p className="text-[#64748B]">SESSION: 2 of 8 | TIME: {formatTime(timeRemaining)} remaining</p>
      </div>

      {/* Main Timer Card */}
      <Card className="p-8 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
        <div className="text-center space-y-6">
          {/* Timer Display */}
          <div className="space-y-4">
            <div className="text-4xl font-bold text-[#2563EB]">
              {formatTime(timeRemaining)}
            </div>
            
            {/* Tree Visualization */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="text-6xl">🌳</div>
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                <Progress value={sessionProgress} className="w-20 h-2" />
              </div>
            </div>
            
            <div className="text-lg font-medium text-[#10B981]">
              Progress: {Math.round(sessionProgress)}% Complete
            </div>
          </div>

          {/* Current Task */}
          <div className="bg-[#F8FAFC] p-4 rounded-lg">
            <p className="text-sm text-[#1E293B] font-medium">
              Task: Identify 5 academic sources for urban sustainability case studies
            </p>
          </div>
        </div>
      </Card>

      {/* Session Metrics */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">SESSION METRICS:</h3>
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Focus Score</div>
            <div className="text-xl font-semibold text-[#1E293B]">89%</div>
            <Progress value={89} className="w-full h-1 mt-2" />
          </Card>
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Productivity</div>
            <div className="text-xl font-semibold text-[#1E293B]">92%</div>
            <Progress value={92} className="w-full h-1 mt-2" />
          </Card>
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Consistency</div>
            <div className="text-xl font-semibold text-[#1E293B]">94%</div>
            <Progress value={94} className="w-full h-1 mt-2" />
          </Card>
        </div>
      </div>

      {/* Session Progress */}
      <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-[#1E293B]">Overall Session Progress</span>
            <span className="text-sm text-[#64748B]">{Math.round(overallProgress)}% of 2 hours</span>
          </div>
          <Progress value={overallProgress} className="w-full h-3" />
        </div>
      </Card>

      {/* Control Buttons */}
      <div className="flex gap-3">
        <Button 
          onClick={() => setIsRunning(!isRunning)}
          variant="outline"
          className="flex-1 border-[#E2E8F0] text-[#64748B] py-4 rounded-xl font-medium"
        >
          {isRunning ? '⏸️ PAUSE' : '▶️ RESUME'}
        </Button>
        <Button 
          className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white py-4 rounded-xl font-medium"
        >
          ⏹️ COMPLETE
        </Button>
        <Button 
          variant="outline"
          className="flex-1 border-[#E2E8F0] text-[#64748B] py-4 rounded-xl font-medium"
        >
          🔧 ADJUST
        </Button>
      </div>
    </div>
  );
}