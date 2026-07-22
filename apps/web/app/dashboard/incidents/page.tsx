"use client";
import React, { useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function IncidentsPage() {
  const [query, setQuery] = useState('Gas leaks during welding or hot work');
  const [synthesis, setSynthesis] = useState<string | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);

    try {
      const [{ data: incs }, { data: nms }, { data: docs }] = await Promise.all([
        supabase.from('incidents').select('*, plant_zones(name)'),
        supabase.from('near_miss_reports').select('*, plant_zones(name)'),
        supabase.from('compliance_documents').select('*'),
      ]);

      const contextItems: any[] = [];
      (incs || []).forEach((i) => contextItems.push({ type: 'Past Incident', title: i.description, details: i.root_cause, zone: i.plant_zones?.name }));
      (nms || []).forEach((n) => contextItems.push({ type: 'Near Miss Report', title: n.description, zone: n.plant_zones?.name }));
      (docs || []).forEach((d) => contextItems.push({ type: 'Compliance Standard', title: d.title, details: d.content }));

      setSources(contextItems);

      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an AI Incident Pattern Intelligence engine. Synthesize past plant incident records, near-miss reports, and compliance guidelines to answer the user query. Provide structured insights citing specific source references.',
            },
            {
              role: 'user',
              content: `Query: ${query}\n\nAvailable Context Records:\n${JSON.stringify(contextItems)}`,
            },
          ],
          opts: { model: 'reasoning' },
        }),
      });

      const data = await res.json();
      setSynthesis(data.result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Incident Pattern Intelligence (RAG)</h1>
        <p className="text-muted-foreground text-sm mt-1">
          RAG Search over past plant incidents, near-miss logs, and compliance standards powered by Groq
        </p>
      </div>

      <form onSubmit={handleSearch} className="p-4 rounded-xl border bg-card flex gap-3 shadow-sm">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 p-3 rounded-lg border bg-background text-sm font-medium"
          placeholder="Ask about historical patterns or root causes (e.g. 'Gas pressure spikes during hot work')..."
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg transition-colors text-sm"
        >
          {loading ? 'Synthesizing with Groq RAG...' : 'Search Patterns'}
        </button>
      </form>

      {synthesis && (
        <div className="p-6 rounded-xl border bg-card shadow-md space-y-3">
          <div className="flex items-center gap-2 text-teal-400 font-bold text-sm uppercase tracking-wider">
            <span>🤖 Groq Pattern Synthesis</span>
          </div>
          <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-sans bg-background/50 p-4 rounded-lg border">
            {synthesis}
          </div>
        </div>
      )}

      {sources.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Retrieved Context Records ({sources.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sources.map((s, idx) => (
              <div key={idx} className="p-4 rounded-xl border bg-card space-y-1 text-xs">
                <span className="font-bold text-teal-500 uppercase">{s.type}</span>
                <p className="font-semibold text-foreground text-sm">{s.title}</p>
                {s.details && <p className="text-muted-foreground">{s.details}</p>}
                {s.zone && <div className="text-[10px] text-muted-foreground pt-1">Zone: {s.zone}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
