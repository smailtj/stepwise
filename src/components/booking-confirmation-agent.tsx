import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useState, useEffect } from "react";

interface BookingConfirmationAgentProps {
  onBack: () => void;
}

type CallStatus = 'idle' | 'dialing' | 'ringing' | 'connected' | 'confirming' | 'confirmed' | 'failed';

interface Booking {
  id: string;
  customerName: string;
  service: string;
  date: string;
  time: string;
  phone: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export function BookingConfirmationAgent({ onBack }: BookingConfirmationAgentProps) {
  const [callStatus, setCallStatus] = useState<CallStatus>('idle');
  const [currentBooking, setCurrentBooking] = useState<Booking>({
    id: "BK-2024-001",
    customerName: "Dr. Sarah Anderson",
    service: "Research Consultation",
    date: "December 15, 2024",
    time: "10:00 AM",
    phone: "+1 (555) 123-4567",
    status: 'pending'
  });
  const [callDuration, setCallDuration] = useState(0);
  const [transcript, setTranscript] = useState<string[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStatus === 'connected' || callStatus === 'confirming') {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const initiateCall = () => {
    setCallStatus('dialing');
    setTranscript([]);
    setCallDuration(0);
    
    // Simulate call progression
    setTimeout(() => {
      setCallStatus('ringing');
      setTranscript(['📞 Dialing customer...']);
    }, 1500);
    
    setTimeout(() => {
      setCallStatus('connected');
      setTranscript(prev => [...prev, '✅ Call connected']);
      setTranscript(prev => [...prev, '🤖 Agent: "Hello, this is StepWise AI calling to confirm your booking."']);
    }, 3500);
    
    setTimeout(() => {
      setTranscript(prev => [...prev, '👤 Customer: "Yes, this is Sarah."']);
    }, 6000);
    
    setTimeout(() => {
      setCallStatus('confirming');
      setTranscript(prev => [...prev, '🤖 Agent: "I\'m calling to confirm your Research Consultation on December 15th at 10:00 AM. Can you confirm this appointment?"']);
    }, 8500);
    
    setTimeout(() => {
      setTranscript(prev => [...prev, '👤 Customer: "Yes, that works perfectly for me."']);
    }, 12000);
    
    setTimeout(() => {
      setTranscript(prev => [...prev, '🤖 Agent: "Great! Your booking is now confirmed. You\'ll receive a confirmation email shortly."']);
      setTranscript(prev => [...prev, '✅ Booking confirmed successfully']);
      setCallStatus('confirmed');
      setCurrentBooking(prev => ({ ...prev, status: 'confirmed' }));
    }, 15000);
  };

  const getStatusColor = (status: CallStatus) => {
    switch (status) {
      case 'idle': return 'bg-gray-500';
      case 'dialing': return 'bg-yellow-500';
      case 'ringing': return 'bg-yellow-500';
      case 'connected': return 'bg-blue-500';
      case 'confirming': return 'bg-blue-500';
      case 'confirmed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: CallStatus) => {
    switch (status) {
      case 'idle': return 'Ready';
      case 'dialing': return 'Dialing...';
      case 'ringing': return 'Ringing...';
      case 'connected': return 'Connected';
      case 'confirming': return 'Confirming Booking';
      case 'confirmed': return 'Confirmed';
      case 'failed': return 'Failed';
      default: return 'Unknown';
    }
  };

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
        <h1 className="text-lg font-semibold text-[#1E293B]">BOOKING CONFIRMATION AGENT</h1>
        <p className="text-sm text-[#64748B]">AI-POWERED CALL CONFIRMATION SYSTEM</p>
        <div className="h-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-full"></div>
      </div>

      {/* Status Banner */}
      <Card className="p-4 bg-gradient-to-r from-[#2563EB]/10 to-[#7C3AED]/10 border-[#2563EB]/20 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📞</span>
            <div>
              <div className="font-medium text-[#1E293B]">Call Status: {getStatusText(callStatus)}</div>
              {callStatus !== 'idle' && (
                <div className="text-sm text-[#64748B]">Duration: {formatDuration(callDuration)}</div>
              )}
            </div>
          </div>
          <Badge className={`${getStatusColor(callStatus)} text-white px-4 py-1`}>
            {getStatusText(callStatus)}
          </Badge>
        </div>
      </Card>

      {/* Booking Details */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">BOOKING DETAILS</h3>
        <Card className="p-5 bg-white border-[#E2E8F0] rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="text-sm text-[#64748B]">Booking ID</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.id}</div>
            </div>
            <Badge 
              className={`${
                currentBooking.status === 'confirmed' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              {currentBooking.status.toUpperCase()}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-[#64748B]">Customer Name</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.customerName}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748B]">Service</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.service}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748B]">Date</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.date}</div>
            </div>
            <div>
              <div className="text-sm text-[#64748B]">Time</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.time}</div>
            </div>
            <div className="col-span-2">
              <div className="text-sm text-[#64748B]">Phone Number</div>
              <div className="font-medium text-[#1E293B]">{currentBooking.phone}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Call Transcript */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">CALL TRANSCRIPT</h3>
        <Card className="p-4 bg-white border-[#E2E8F0] rounded-xl shadow-sm min-h-[200px]">
          {transcript.length === 0 ? (
            <div className="flex items-center justify-center h-[180px] text-[#64748B]">
              No active call. Click "Initiate Call" to start.
            </div>
          ) : (
            <div className="space-y-3">
              {transcript.map((line, index) => (
                <div key={index} className="text-sm text-[#1E293B] py-1 border-b border-[#E2E8F0] last:border-0">
                  {line}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Agent Metrics */}
      <div className="space-y-3">
        <h3 className="font-semibold text-[#1E293B]">AGENT PERFORMANCE</h3>
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Success Rate</div>
            <div className="text-2xl font-semibold text-[#10B981]">96%</div>
          </Card>
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Avg Call Time</div>
            <div className="text-2xl font-semibold text-[#2563EB]">2:45</div>
          </Card>
          <Card className="p-4 text-center bg-white border-[#E2E8F0] rounded-xl shadow-sm">
            <div className="text-sm font-medium text-[#64748B] mb-1">Calls Today</div>
            <div className="text-2xl font-semibold text-[#7C3AED]">24</div>
          </Card>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3">
        <Button 
          onClick={initiateCall}
          disabled={callStatus !== 'idle' && callStatus !== 'confirmed' && callStatus !== 'failed'}
          className="flex-1 bg-[#2563EB] hover:bg-[#1d4ed8] text-white py-4 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          📞 INITIATE CALL
        </Button>
        <Button 
          onClick={() => {
            setCallStatus('idle');
            setCallDuration(0);
            setTranscript([]);
          }}
          variant="outline"
          disabled={callStatus === 'idle'}
          className="flex-1 border-[#E2E8F0] text-[#64748B] py-4 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🔄 RESET
        </Button>
      </div>
    </div>
  );
}
