import { useState } from 'react';
import { Dashboard } from './components/dashboard';
import { ProjectIntake } from './components/project-intake';
import { AIProcessing } from './components/ai-processing';
import { ProjectRoadmap } from './components/project-roadmap';
import { FocusSession } from './components/focus-session';
import { BookingConfirmationAgent } from './components/booking-confirmation-agent';

type Screen = 'dashboard' | 'intake' | 'processing' | 'roadmap' | 'session' | 'booking-agent';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard onCreateProject={() => setCurrentScreen('intake')} onOpenBookingAgent={() => setCurrentScreen('booking-agent')} />;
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
      case 'booking-agent':
        return <BookingConfirmationAgent onBack={() => setCurrentScreen('dashboard')} />;
      default:
        return <Dashboard onCreateProject={() => setCurrentScreen('intake')} onOpenBookingAgent={() => setCurrentScreen('booking-agent')} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-['Inter',sans-serif] text-[16px]">
      {renderScreen()}
    </div>
  );
}