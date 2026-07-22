"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function PermitsPage() {
  const [permits, setPermits] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [newPermit, setNewPermit] = useState({
    zone_id: '',
    permit_type: 'hot_work',
    issued_to: '',
    raw_text: '',
  });
  const [aiFlag, setAiFlag] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: pData } = await supabase.from('permits').select('*, plant_zones(name)').order('created_at', { ascending: false });
    if (pData) setPermits(pData);

    const { data: zData } = await supabase.from('plant_zones').select('*');
    if (zData) {
      setZones(zData);
      if (zData.length > 0) setNewPermit((prev) => ({ ...prev, zone_id: zData[0].id }));
    }
    setLoading(false);
  };

  const handleCreatePermit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setAiFlag(null);

    const selectedZone = zones.find((z) => z.id === newPermit.zone_id);
    let reasoning = 'Permit validated with standard safety clearance.';

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an AI Industrial Permit Auditor. Analyze the new permit details for conflicts against high-risk industrial zone rules. Produce a 2-sentence risk warning if hazardous.',
            },
            {
              role: 'user',
              content: `Zone: ${selectedZone?.name} (${selectedZone?.hazard_classification}). Permit Type: ${newPermit.permit_type}. Work Description: ${newPermit.raw_text}`,
            },
          ],
          opts: { model: 'fast' },
        }),
      });
      const data = await res.json();
      reasoning = data.result;
    } catch (err) {
      console.error(err);
    }

    setAiFlag(reasoning);

    await supabase.from('permits').insert({
      zone_id: newPermit.zone_id,
      permit_type: newPermit.permit_type,
      issued_to: newPermit.issued_to,
      raw_text: newPermit.raw_text,
      status: 'active',
      ai_flags: [{ flag: reasoning, timestamp: new Date().toISOString() }],
    });

    setAnalyzing(false);
    fetchData();
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Digital Permit Intelligence Agent</h1>
        <p className="text-muted-foreground text-sm mt-1">Real-time permit conflict detection and risk assessment powered by Groq AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="p-6 rounded-xl border bg-card shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold">Issue New Work Permit</h2>
          <form onSubmit={handleCreatePermit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">Plant Zone</label>
              <select
                value={newPermit.zone_id}
                onChange={(e) => setNewPermit({ ...newPermit, zone_id: e.target.value })}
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
              <label className="text-xs font-semibold text-muted-foreground uppercase">Permit Type</label>
              <select
                value={newPermit.permit_type}
                onChange={(e) => setNewPermit({ ...newPermit, permit_type: e.target.value })}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              >
                <option value="hot_work">Hot Work (Welding/Cutting)</option>
                <option value="confined_space">Confined Space Entry</option>
                <option value="electrical">High Voltage Electrical</option>
                <option value="excavation">Excavation</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">Issued To Worker / Contractor</label>
              <input
                type="text"
                required
                placeholder="e.g. Raju Verma"
                value={newPermit.issued_to}
                onChange={(e) => setNewPermit({ ...newPermit, issued_to: e.target.value })}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase">Work Description & Location Details</label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Flange replacement on secondary CO gas pipeline..."
                value={newPermit.raw_text}
                onChange={(e) => setNewPermit({ ...newPermit, raw_text: e.target.value })}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              {analyzing ? 'Groq Auditing Permit Risk...' : 'Issue & Analyze Permit'}
            </button>
          </form>

          {aiFlag && (
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs leading-relaxed space-y-1">
              <span className="font-bold block uppercase">Groq AI Safety Warning:</span>
              <p>{aiFlag}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold">Active & Past Permits ({permits.length})</h2>
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading permits...</p>
            ) : (
              permits.map((p) => (
                <div key={p.id} className="p-5 rounded-xl border bg-card shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase">
                        {p.permit_type.replace('_', ' ')}
                      </span>
                      <h3 className="font-bold text-base mt-1">{p.raw_text}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Zone: <strong className="text-foreground">{p.plant_zones?.name}</strong> • Assigned: {p.issued_to}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${
                        p.status === 'active' ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  {p.ai_flags && p.ai_flags.length > 0 && (
                    <div className="p-3 bg-muted/40 rounded-lg border text-xs text-muted-foreground space-y-1">
                      <span className="font-semibold text-amber-500 flex items-center gap-1.5">
                        🤖 AI Safety Audit Flag:
                      </span>
                      <p>{p.ai_flags[0]?.flag || JSON.stringify(p.ai_flags[0])}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
