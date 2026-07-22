"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function NearMissPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [description, setDescription] = useState('');
  const [selectedZone, setSelectedZone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: rData } = await supabase.from('near_miss_reports').select('*, plant_zones(name)').order('created_at', { ascending: false });
    if (rData) setReports(rData);

    const { data: zData } = await supabase.from('plant_zones').select('*');
    if (zData) {
      setZones(zData);
      if (zData.length > 0) setSelectedZone(zData[0].id);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    setSubmitting(true);

    let patternTags: string[] = [];

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an industrial safety AI classifier. Analyze the near-miss description and output a JSON array of 3 concise safety tags (e.g. ["PPE Violation", "Gas Hazard", "Hot Work"]). Output valid JSON array only.',
            },
            {
              role: 'user',
              content: description,
            },
          ],
          opts: { model: 'fast', json: true },
        }),
      });
      const data = await res.json();
      try {
        patternTags = JSON.parse(data.result);
      } catch (err) {
        patternTags = ['Unclassified Hazard', 'Near Miss'];
      }
    } catch (err) {
      patternTags = ['Safety Observation'];
    }

    await supabase.from('near_miss_reports').insert({
      zone_id: selectedZone,
      description,
      ai_pattern_tags: patternTags,
    });

    setDescription('');
    setSubmitting(false);
    fetchData();
  };

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Near-Miss Reporting Agent</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Report proactive safety observations with automatic Groq AI pattern tagging
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="p-6 rounded-xl border bg-card shadow-sm space-y-4 h-fit">
          <h2 className="text-lg font-bold">Submit Safety Observation</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label className="text-xs font-semibold text-muted-foreground uppercase">Observation Description</label>
              <textarea
                required
                rows={4}
                placeholder="Describe what you observed (e.g. Worker walked past hot work area without welding shield...)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-md border bg-background text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              {submitting ? 'Analyzing & Tagging with AI...' : 'Submit Near-Miss Report'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold">Recent Near-Miss Logs ({reports.length})</h2>
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading observations...</p>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="p-5 rounded-xl border bg-card shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-sm leading-relaxed text-foreground">{r.description}</h3>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2">
                      {new Date(r.created_at).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
                    <span>Zone: <strong className="text-foreground">{r.plant_zones?.name || 'Plant Wide'}</strong></span>
                    <div className="flex gap-1.5 flex-wrap">
                      {r.ai_pattern_tags &&
                        r.ai_pattern_tags.map((tag: string, idx: number) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                            #{tag}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
