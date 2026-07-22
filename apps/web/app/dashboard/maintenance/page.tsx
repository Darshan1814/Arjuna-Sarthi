"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function MaintenancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [narrative, setNarrative] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('maintenance_records')
      .select('*, plant_zones(name)')
      .then(({ data }) => setRecords(data || []));
  }, []);

  const generateCorrelations = async () => {
    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an industrial predictive maintenance engineer. Analyze the maintenance logs and zone conditions. Narrate why overdue equipment maintenance correlates to elevated compound risk alert frequency.',
            },
            {
              role: 'user',
              content: JSON.stringify(records),
            },
          ],
          opts: { model: 'fast' },
        }),
      });
      const data = await res.json();
      setNarrative(data.result);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Predictive Maintenance-Risk Correlator</h1>
          <p className="text-muted-foreground text-sm mt-1">Cross-correlate equipment degradation with zone risk scores</p>
        </div>
        <button
          onClick={generateCorrelations}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg text-sm"
        >
          ⚡ Correlate Risk with Groq
        </button>
      </div>

      {narrative && (
        <div className="p-6 rounded-2xl border bg-card shadow-md space-y-2">
          <h3 className="font-bold text-teal-400 text-sm uppercase">Groq Predictive Analysis</h3>
          <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{narrative}</p>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Equipment Maintenance Schedule ({records.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {records.map((r) => (
            <div key={r.id} className="p-5 rounded-2xl border bg-card space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-teal-400 text-sm">{r.equipment_tag}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold uppercase">
                  {r.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Zone: {r.plant_zones?.name}</p>
              <p className="text-xs text-foreground font-medium">Type: {r.maintenance_type}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
