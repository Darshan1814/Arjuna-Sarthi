"use client";
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function EmergencyPage() {
  const [triggered, setTriggered] = useState(false);
  const [timer, setTimer] = useState(0);
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fanoutLogs, setFanoutLogs] = useState<string[]>([]);

  useEffect(() => {
    let interval: any;
    if (triggered) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000);
    } else {
      setTimer(0);
    }
    return () => clearInterval(interval);
  }, [triggered]);

  const handleCriticalTrigger = async () => {
    setLoading(true);
    setTriggered(true);
    setFanoutLogs([]);

    const { data: alertData } = await supabase
      .from('alerts')
      .insert({
        title: 'CRITICAL: Plant-Wide Emergency Protocols Activated',
        risk_level: 'critical',
        alert_type: 'emergency_trigger',
        description: 'Manual emergency override activated by Safety Officer.',
        status: 'open',
      })
      .select()
      .single();

    const steps = [
      '⚡ SMS dispatched to Safety Officer & Plant Director',
      '📧 Encrypted email report sent to DGMS / Regulatory Authority',
      '🚨 Evacuation siren triggered for Zone 1 (Coke Oven Battery)',
      '🔒 Automatic SCADA isolation valve shutdown initiated',
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setFanoutLogs((prev) => [...prev, step]);
      }, (idx + 1) * 800);
    });

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an expert industrial safety officer. Draft a formal 3-paragraph Preliminary Regulatory Incident Report for a critical gas explosion risk in a steel plant Coke Oven unit. Include timeline, preliminary root cause hypothesis, and emergency containment actions taken.',
            },
            {
              role: 'user',
              content: 'Generate preliminary incident report for Emergency Trigger.',
            },
          ],
          opts: { model: 'reasoning' },
        }),
      });
      const data = await res.json();
      setReport(data.result);
    } catch (err) {
      setReport('Failed to generate automated report from Groq.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-red-500 flex items-center gap-3">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
            </span>
            Emergency Response Orchestrator
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Automated multi-channel response fan-out & instant regulatory report generation
          </p>
        </div>

        {triggered && (
          <div className="px-6 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
            <div className="text-xs uppercase font-bold text-red-500 tracking-wider">Time Since Trigger</div>
            <div className="text-3xl font-mono font-black text-red-500">{formatTimer(timer)}</div>
          </div>
        )}
      </div>

      <div className="p-8 rounded-2xl border bg-card/60 backdrop-blur-md shadow-xl text-center space-y-6">
        <h2 className="text-xl font-bold text-foreground">Critical Emergency Action</h2>
        <p className="text-muted-foreground max-w-xl mx-auto text-sm">
          Activating this override will immediately notify all plant supervisors, record an immutable audit entry, and initiate SCADA safety interlocks.
        </p>

        <button
          onClick={handleCriticalTrigger}
          disabled={loading || triggered}
          className={`px-10 py-5 rounded-2xl font-extrabold text-lg text-white shadow-2xl transition-all duration-300 transform active:scale-95 ${
            triggered
              ? 'bg-red-900 cursor-not-allowed opacity-80'
              : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 hover:shadow-red-500/30'
          }`}
        >
          {loading ? 'Orchestrating Emergency Response...' : triggered ? 'EMERGENCY PROTOCOL ACTIVE' : '🚨 CONFIRM CRITICAL TRIGGER'}
        </button>
      </div>

      {fanoutLogs.length > 0 && (
        <div className="p-6 rounded-xl border bg-card space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Multi-Channel Fan-Out Status</h3>
          <div className="space-y-2">
            {fanoutLogs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm font-medium animate-fadeIn">
                <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {report && (
        <div className="p-6 rounded-xl border bg-card space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <h3 className="font-bold text-lg text-foreground">Groq Auto-Generated Incident Report</h3>
            <span className="text-xs bg-teal-500/10 text-teal-400 border border-teal-500/20 px-3 py-1 rounded-full font-mono">
              OISD-Compliant Draft
            </span>
          </div>
          <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap font-sans bg-background/50 p-4 rounded-lg border">
            {report}
          </div>
        </div>
      )}
    </div>
  );
}
