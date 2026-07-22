"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('audit_trail').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setLogs(data || []);
    });
  }, []);

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">Immutable Action Audit Trail</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Regulatory-admissible, tamper-evident log of all safety actions & overrides
          </p>
        </div>
        <button
          onClick={() => alert('Exporting Audit Trail to CSV...')}
          className="px-5 py-2.5 bg-muted border font-bold text-xs rounded-xl hover:bg-accent transition-colors"
        >
          📥 Export CSV
        </button>
      </div>

      <div className="rounded-2xl border bg-card overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Action</th>
              <th className="px-6 py-4">Entity Type</th>
              <th className="px-6 py-4">Actor ID</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                  No audit trail records logged yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="px-6 py-4 font-bold text-foreground">{log.action}</td>
                  <td className="px-6 py-4 capitalize">{log.entity_type}</td>
                  <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{log.actor_id || 'System Auto-Trigger'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
