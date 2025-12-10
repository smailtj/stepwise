// src/components/WelcomeScreen.tsx
import { Button } from "./ui/button";

interface WelcomeScreenProps {
  onSignup: () => void;
}

export function WelcomeScreen({ onSignup }: WelcomeScreenProps) {
  return (
    <div className="ios-screen space-y-8 p-6">
      <div className="ios-nav">
        <p className="ios-nav-small">StepWise AI</p>
        <p className="ios-nav-title text-base">Welcome</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-8">
        <div className="text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-[rgba(10,132,255,0.12)] flex items-center justify-center text-4xl mx-auto">
            🧠
          </div>
          <h1 className="text-2xl font-bold text-ios-label">StepWise AI Pro</h1>
          <p className="text-ios-muted text-sm max-w-xs mx-auto">
            Break down complex projects into achievable steps with AI-powered planning
          </p>
        </div>

        <div className="w-full space-y-4">
          <Button className="w-full justify-center" onClick={onSignup}>
            Get Started
          </Button>
          
          <div className="text-center text-xs text-ios-muted">
            <p>Already have an account?</p>
            <button className="text-ios-primary mt-1">Sign In</button>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-ios-muted space-y-2">
        <p>By continuing, you agree to our Terms and Privacy Policy</p>
        <div className="flex items-center justify-center gap-2">
          <span className="h-1 w-1 rounded-full bg-ios-muted"></span>
          <span>Academic</span>
          <span className="h-1 w-1 rounded-full bg-ios-muted"></span>
          <span>Research</span>
          <span className="h-1 w-1 rounded-full bg-ios-muted"></span>
          <span>Productivity</span>
        </div>
      </div>
    </div>
  );
}