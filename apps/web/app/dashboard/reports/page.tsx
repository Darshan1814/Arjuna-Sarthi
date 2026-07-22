"use client";
import React, { useState } from 'react';

export default function ReportsPage() {
  const [generating, setGenerating] = useState(false);
  const [reportText, setReportText] = useState<string | null>(null);

  const generateReport = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an industrial safety regulatory report composer. Generate a complete 4-section OISD Regulatory Incident & Risk Audit Report for Vizag Steel Coke Oven Battery containing Timeline, Root Cause Analysis, Regulatory References, and Corrective Action Plan.',
            },
            {
              role: 'user',
              content: 'Generate regulatory report.',
            },
          ],
          opts: { model: 'reasoning' },
        }),
      });
      const data = await res.json();
      setReportText(data.result);
    } catch (err) {
      setReportText('Failed to compose regulatory report with Groq.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Auto-Generated Regulatory Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">Compose OISD & DGMS compliant regulatory reports automatically using Groq</p>
        </div>
        <button
          onClick={generateReport}
          disabled={generating}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg text-sm"
        >
          {generating ? 'Drafting Report with Groq...' : '📄 Generate Regulatory Report'}
        </button>
      </div>

      {reportText && (
        <div className="p-8 rounded-2xl border bg-card shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b pb-4">
            <h2 className="font-bold text-lg text-foreground">Formal Regulatory Report (OISD / Factory Act)</h2>
            <button onClick={() => window.print()} className="px-4 py-2 bg-muted text-xs font-bold rounded-lg border">
              🖨️ Print / Save PDF
            </button>
          </div>
          <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-mono bg-background/50 p-6 rounded-xl border">
            {reportText}
          </div>
        </div>
      )}
    </div>
  );
}
