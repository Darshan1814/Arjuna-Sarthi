"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function CompliancePage() {
  const [docs, setDocs] = useState<any[]>([]);
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    supabase.from('compliance_documents').select('*').then(({ data }) => setDocs(data || []));
  }, []);

  const runComplianceAudit = async () => {
    setAnalyzing(true);
    setAuditResult(null);

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an OISD & DGMS Industrial Audit Auditor. Cross-reference current plant conditions against regulatory standards and output a ranked list of 3 deviations before audit with severity and corrective action.',
            },
            {
              role: 'user',
              content: `Standards: ${JSON.stringify(docs)}`,
            },
          ],
          opts: { model: 'reasoning' },
        }),
      });

      const data = await res.json();
      setAuditResult(data.result);
    } catch (err) {
      setAuditResult('Failed to run Groq compliance audit.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Quality & Compliance Audit Agent</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Automated OISD & DGMS standard deviation analyzer powered by Groq
          </p>
        </div>
        <button
          onClick={runComplianceAudit}
          disabled={analyzing}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg transition-colors text-sm"
        >
          {analyzing ? 'Auditing Standards with Groq...' : '⚡ Run Compliance Gap Audit'}
        </button>
      </div>

      {auditResult && (
        <div className="p-6 rounded-2xl border bg-card shadow-md space-y-3">
          <h2 className="font-bold text-base text-teal-400">Groq Audit Findings & Recommended Corrective Actions</h2>
          <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-sans bg-background/50 p-4 rounded-xl border">
            {auditResult}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Ingested Regulatory Standards ({docs.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map((doc) => (
            <div key={doc.id} className="p-5 rounded-xl border bg-card shadow-sm space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base text-foreground">{doc.title}</h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 font-mono">
                  {doc.standard}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{doc.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
