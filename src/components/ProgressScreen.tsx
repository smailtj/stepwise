// src/components/ProgressScreen.tsx - UPDATED
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

interface Session {
  id: string;
  taskId: string;
  taskTitle: string;
  stepCompleted: string;
  duration: number;
  feedback: 'done' | 'gave-up' | 'postponed';
  giveUpReason?: string;
  completedAt: Date;
}

interface ProgressScreenProps {
  sessions: Session[];
  onBack: () => void;
}

export function ProgressScreen({ sessions, onBack }: ProgressScreenProps) {
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(s => s.feedback === 'done').length;
  const postponedSessions = sessions.filter(s => s.feedback === 'postponed').length;
  const gaveUpSessions = sessions.filter(s => s.feedback === 'gave-up').length;
  
  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);
  const completionRate = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0;

  // Calculate give-up reasons
  const giveUpReasons = sessions
    .filter(s => s.giveUpReason)
    .reduce((acc, session) => {
      const reason = session.giveUpReason || 'Unknown';
      acc[reason] = (acc[reason] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  
  const totalGiveUps = Object.values(giveUpReasons).reduce((a, b) => a + b, 0);
  
  // Sort reasons by frequency
  const sortedReasons = Object.entries(giveUpReasons)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFeedbackIcon = (feedback: string) => {
    switch (feedback) {
      case 'done': return '✅';
      case 'postponed': return '⏸️';
      case 'gave-up': return '⚠️';
      default: return '❓';
    }
  };

  const getFeedbackColor = (feedback: string) => {
    switch (feedback) {
      case 'done': return 'text-green-600';
      case 'postponed': return 'text-blue-600';
      case 'gave-up': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="ios-screen space-y-5">
      <div className="ios-nav flex items-center gap-3">
        <button onClick={onBack} className="text-ios-primary text-sm">
          ← Back
        </button>
        <div>
          <p className="ios-nav-small">Analytics</p>
          <p className="ios-nav-title text-base">Progress Dashboard</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="text-2xl mb-2">🎯</div>
          <div className="text-xs text-ios-muted">Completion Rate</div>
          <div className="text-lg font-bold text-ios-label">{Math.round(completionRate)}%</div>
        </Card>
        
        <Card className="p-4 text-center">
          <div className="text-2xl mb-2">⏱️</div>
          <div className="text-xs text-ios-muted">Total Focus Time</div>
          <div className="text-lg font-bold text-ios-label">{formatDuration(totalMinutes)}</div>
        </Card>

        <Card className="p-4 text-center">
          <div className="text-2xl mb-2">📊</div>
          <div className="text-xs text-ios-muted">Total Sessions</div>
          <div className="text-lg font-bold text-ios-label">{totalSessions}</div>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-ios-label">Session Breakdown</p>
          <p className="text-xs text-ios-muted">{totalSessions} total sessions</p>
        </div>
        <Progress value={completionRate} className="h-3" />
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold text-green-600">{completedSessions}</div>
            <div className="text-xs text-ios-muted">Completed</div>
          </div>
          <div>
            <div className="text-lg font-bold text-blue-600">{postponedSessions}</div>
            <div className="text-xs text-ios-muted">Postponed</div>
          </div>
          <div>
            <div className="text-lg font-bold text-red-600">{gaveUpSessions}</div>
            <div className="text-xs text-ios-muted">Gave Up</div>
          </div>
        </div>
      </Card>

      {/* Give-Up Analytics Section */}
      {totalGiveUps > 0 && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[rgba(255,59,48,0.12)] flex items-center justify-center text-lg">
              📊
            </div>
            <div>
              <p className="text-sm font-semibold text-ios-label">Session Stop Reasons</p>
              <p className="text-xs text-ios-muted">
                Most common reasons for stopping sessions
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            {sortedReasons.map(([reason, count]) => (
              <div key={reason} className="flex items-center justify-between">
                <span className="text-sm text-ios-label">{reason}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-red-500 rounded-full"
                      style={{ width: `${(count / totalGiveUps) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-ios-muted">{count}</span>
                </div>
              </div>
            ))}
          </div>
          
          <p className="text-xs text-ios-muted text-center">
            Total stops tracked: {totalGiveUps}
          </p>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="ios-section-title">Recent Sessions</h2>
        <div className="ios-list">
          {sessions.length > 0 ? (
            sessions.slice(0, 5).map((session) => (
              <div key={session.id} className="ios-list-row">
                <div>
                  <p className="text-sm text-ios-label">{session.taskTitle}</p>
                  <p className="text-xs text-ios-muted">
                    {session.stepCompleted} • {formatDuration(session.duration)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs ${getFeedbackColor(session.feedback)}`}>
                      {getFeedbackIcon(session.feedback)} {session.feedback}
                    </span>
                  </div>
                  <span className="text-xs text-ios-muted">
                    {formatDate(session.completedAt)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="ios-list-row">
              <div className="text-center py-8 w-full">
                <div className="text-4xl mb-4">📊</div>
                <p className="text-ios-label text-sm">No sessions yet</p>
                <p className="text-xs text-ios-muted">Start your first focus session to see analytics</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <Button className="w-full justify-center" onClick={onBack}>
          Back to Dashboard
        </Button>
        <Button variant="secondary" className="w-full justify-center">
          Export Analytics
        </Button>
      </div>
    </div>
  );
}