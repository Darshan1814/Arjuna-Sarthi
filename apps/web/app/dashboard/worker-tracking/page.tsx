"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function WorkerTrackingPage() {
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkers();
    const channel = supabase
      .channel('workers_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workers' }, () => fetchWorkers())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchWorkers = async () => {
    const { data } = await supabase
      .from('workers')
      .select('*, profiles(full_name, role, phone), plant_zones(name, hazard_classification)');
    if (data) setWorkers(data);
    setLoading(false);
  };

  const togglePpe = async (id: string, current: boolean) => {
    await supabase.from('workers').update({ ppe_compliant: !current }).eq('id', id);
    fetchWorkers();
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Worker Geolocation & PPE Compliance Tracker</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time GPS positioning & PPE safety violation detection
          </p>
        </div>
        <div className="flex gap-3">
          <span className="px-3 py-1 bg-teal-500/10 text-teal-400 border border-teal-500/20 text-xs font-bold rounded-full">
            {workers.filter((w) => w.ppe_compliant).length} Compliant
          </span>
          <span className="px-3 py-1 bg-red-500/10 text-red-500 border border-red-500/20 text-xs font-bold rounded-full">
            {workers.filter((w) => !w.ppe_compliant).length} PPE Violations
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading worker GPS telemetry...</p>
        ) : (
          workers.map((worker) => (
            <div
              key={worker.id}
              className={`p-6 rounded-2xl border bg-card shadow-sm space-y-4 transition-all ${
                !worker.ppe_compliant ? 'border-red-500/40 bg-red-500/5' : ''
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg text-foreground">{worker.profiles?.full_name || 'Field Operator'}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{worker.profiles?.role?.replace('_', ' ')}</p>
                </div>
                <button
                  onClick={() => togglePpe(worker.id, worker.ppe_compliant)}
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all ${
                    worker.ppe_compliant
                      ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                      : 'bg-red-500/20 text-red-500 border border-red-500/30 animate-pulse'
                  }`}
                >
                  {worker.ppe_compliant ? '✓ PPE Compliant' : '⚠️ PPE VIOLATION'}
                </button>
              </div>

              <div className="p-3 bg-muted/40 rounded-xl space-y-1.5 text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>Current Zone:</span>
                  <strong className="text-foreground">{worker.plant_zones?.name || 'Unassigned'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Hazard Class:</span>
                  <span className="text-amber-500 font-semibold">{worker.plant_zones?.hazard_classification || 'Standard'}</span>
                </div>
                <div className="flex justify-between">
                  <span>GPS Coords:</span>
                  <span className="font-mono text-foreground">
                    {worker.last_location ? `${worker.last_location.lat}, ${worker.last_location.lng}` : 'Signal Lost'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
