"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function ShiftLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [notes, setNotes] = useState('');
  const [selectedZone, setSelectedZone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLogs();
    supabase.from('plant_zones').select('*').then(({ data }) => {
      if (data) {
        setZones(data);
        if (data.length > 0) setSelectedZone(data[0].id);
      }
    });
  }, []);

  const fetchLogs = async () => {
    const { data } = await supabase.from('shift_logs').select('*, plant_zones(name)').order('created_at', { ascending: false });
    if (data) setLogs(data);
  };

  const handleHandoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    setSubmitting(true);

    let summary = 'Standard shift handover logged.';

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an AI Shift Handover Intelligence agent. Summarize raw handover notes into a 3-bullet structured brief (Open Risks, Pending Permits, Watch-items for incoming shift).',
            },
            {
              role: 'user',
              content: notes,
            },
          ],
          opts: { model: 'fast' },
        }),
      });

      const data = await res.json();
      summary = data.result;
    } catch (err) {
      console.error(err);
    }

    await supabase.from('shift_logs').insert({
      zone_id: selectedZone,
      shift_name: 'Shift Alpha (06:00 - 14:00)',
      handover_notes: notes,
      ai_summary: summary,
    });

    setNotes('');
    setSubmitting(false);
    fetchLogs();
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Shift Handover Intelligence</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Eliminate manual handoff errors with Groq AI automated handover briefs
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold">New Shift Handover Entry</h2>
          <form onSubmit={handleHandoverSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">Plant Zone</label>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              >
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">Handover Notes & Watch-items</label>
              <textarea
                required
                rows={5}
                placeholder="Enter notes about valve maintenance, pending permits, or minor gas fluctuations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-md transition-colors"
            >
              {submitting ? 'Summarizing with Groq AI...' : 'Submit Shift Handover'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold">Recent Shift Handovers ({logs.length})</h2>
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="p-5 rounded-2xl border bg-card shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-foreground">{log.plant_zones?.name || 'All Zones'}</span>
                  <span className="text-xs font-mono text-muted-foreground">{new Date(log.created_at).toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground italic">"{log.handover_notes}"</p>
                {log.ai_summary && (
                  <div className="p-4 bg-teal-500/10 border border-teal-500/20 rounded-xl space-y-1 text-xs">
                    <span className="font-bold text-teal-400 block uppercase">🤖 Groq AI Structured Brief:</span>
                    <div className="text-foreground whitespace-pre-wrap leading-relaxed">{log.ai_summary}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
