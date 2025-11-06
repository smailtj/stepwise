import { useState } from 'react';
import { Dashboard } from './components/dashboard';
import { ProjectIntake } from './components/project-intake';
import { AIProcessing } from './components/ai-processing';
import { ProjectRoadmap } from './components/project-roadmap';
import { FocusSession } from './components/focus-session';

type Screen = 'dashboard' | 'intake' | 'processing' | 'roadmap' | 'session';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard onCreateProject={() => setCurrentScreen('intake')} />;
      case 'intake':
        return (
          <ProjectIntake 
            onGenerateRoadmap={() => setCurrentScreen('processing')}
            onBack={() => setCurrentScreen('dashboard')}
          />
        );
      case 'processing':
        return <AIProcessing onComplete={() => setCurrentScreen('roadmap')} />;
      case 'roadmap':
        return (
          <ProjectRoadmap 
            onImplementPlan={() => setCurrentScreen('session')}
            onBack={() => setCurrentScreen('intake')}
          />
        );
      case 'session':
        return <FocusSession onBack={() => setCurrentScreen('dashboard')} />;
      default:
        return <Dashboard onCreateProject={() => setCurrentScreen('intake')} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-['Inter',sans-serif] text-[16px]">
      {renderScreen()}
    </div>
  );
}