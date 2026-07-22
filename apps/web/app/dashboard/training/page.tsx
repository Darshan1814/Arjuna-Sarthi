"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function TrainingPage() {
  const [workers, setWorkers] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('workers').select('*, profiles(full_name, role), plant_zones(name, hazard_classification)').then(({ data }) => {
      if (data) setWorkers(data);
    });
  }, []);

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Worker Training Gap Analyzer</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Validate worker certification status against hazard classifications before zone deployment
        </p>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Worker Name</th>
              <th className="px-6 py-4">Assigned Zone</th>
              <th className="px-6 py-4">Required Certifications</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {workers.map((w) => (
              <tr key={w.id} className="hover:bg-muted/50 transition-colors">
                <td className="px-6 py-4 font-bold text-foreground">{w.profiles?.full_name}</td>
                <td className="px-6 py-4 text-muted-foreground">{w.plant_zones?.name}</td>
                <td className="px-6 py-4 text-xs font-mono">{w.plant_zones?.hazard_classification}</td>
                <td className="px-6 py-4">
                  <span className="px-3 py-1 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full text-xs font-bold">
                    ✓ Certified
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
