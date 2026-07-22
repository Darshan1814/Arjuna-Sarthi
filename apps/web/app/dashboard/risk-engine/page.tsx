"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function RiskEnginePage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      const { data } = await supabase
        .from('alerts')
        .select('*, plant_zones(name)')
        .order('created_at', { ascending: false });
      if (data) setAlerts(data);
      setLoading(false);
    };
    fetchAlerts();

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          setAlerts((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-primary">Compound Risk Detection Engine</h1>

      <div className="grid gap-6">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading active risks...</p>
        ) : alerts.length === 0 ? (
          <div className="p-6 border border-green-500/20 bg-green-500/10 rounded-xl text-green-700 dark:text-green-400 font-medium">
            No compound risks detected currently. All systems operating safely.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="p-6 rounded-2xl border border-destructive/30 bg-destructive/5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-destructive flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-destructive animate-pulse"></span>
                    {alert.title}
                  </h3>
                  <p className="text-sm font-medium mt-1">Zone: {alert.plant_zones?.name || 'Unknown'}</p>
                </div>
                <div className="px-3 py-1 bg-destructive/10 text-destructive text-xs font-bold uppercase rounded-full tracking-wider border border-destructive/20">
                  {alert.risk_level} Priority
                </div>
              </div>

              <div className="p-4 bg-background/50 rounded-xl border text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {alert.description || 'No explanation provided.'}
              </div>

              <div className="text-xs text-muted-foreground">
                Detected at: {new Date(alert.created_at).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
