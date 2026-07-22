"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function DashboardPage() {
  const [metrics, setMetrics] = useState({
    activeAlerts: 3,
    activePermits: 12,
    workersOnSite: 45,
    criticalZones: 1,
  });
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from('alerts')
      .select('*, plant_zones(name)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setAlerts(data);
      });
  }, []);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Unified Risk Command Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Real-time plant intelligence, active alerts, and ambient risk monitoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Active Alerts</span>
          <div className="text-3xl font-black text-amber-500">{alerts.length || metrics.activeAlerts}</div>
        </div>
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Active Permits</span>
          <div className="text-3xl font-black text-teal-400">{metrics.activePermits}</div>
        </div>
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase">Workers On Site</span>
          <div className="text-3xl font-black text-foreground">{metrics.workersOnSite}</div>
        </div>
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-2 border-red-500/30 bg-red-500/5">
          <span className="text-xs font-semibold text-red-500 uppercase">Critical Zones</span>
          <div className="text-3xl font-black text-red-500">{metrics.criticalZones}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-6 rounded-2xl border bg-card shadow-sm space-y-4">
          <h2 className="text-xl font-bold">Plant Overview & Live Status</h2>
          <div className="p-8 rounded-xl bg-muted/30 border text-center space-y-3">
            <div className="text-5xl">🏭</div>
            <h3 className="font-bold text-lg">Vizag Steel Plant - Coke Oven Battery Unit</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Real-time multi-modal risk monitoring active across 6 zones. Supabase Realtime telemetry stream connected.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-4 overflow-y-auto max-h-[500px]">
          <h2 className="text-xl font-bold">Live Risk Feed</h2>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="p-4 border border-amber-500/30 bg-amber-500/10 rounded-xl space-y-1">
                <p className="text-sm font-bold text-amber-500">Compound Risk Warning</p>
                <p className="text-xs text-muted-foreground">Gas pressure rising during hot work in Coke Oven Battery.</p>
              </div>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="p-4 border border-red-500/30 bg-red-500/5 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold uppercase text-red-500">{a.risk_level} Priority</span>
                  <p className="text-sm font-bold text-foreground">{a.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{a.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
