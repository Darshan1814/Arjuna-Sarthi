"use client";
import React from 'react';

export default function AnalyticsPage() {
  const metrics = [
    { title: 'Prediction Lead Time', val: '2.3 Hours', desc: 'Pre-critical alert detection buffer', highlight: true },
    { title: 'False Negative Reduction', val: '94.2%', desc: 'Compared to isolated sensor thresholds', highlight: false },
    { title: 'MTTR Alert Resolution', val: '14.5 Mins', desc: 'Average time to acknowledge compound risk', highlight: false },
    { title: 'AI Permit Conflict Flags', val: '18 Total', desc: 'Prevented unsafe hot work authorizations', highlight: false },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Executive Risk Analytics & Trends</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Business impact analytics proving zero-harm predictive performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className={`p-6 rounded-2xl border bg-card shadow-sm space-y-2 ${
              m.highlight ? 'border-teal-500/40 bg-teal-500/5' : ''
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground uppercase">{m.title}</span>
            <div className="text-3xl font-black tracking-tight text-teal-400">{m.val}</div>
            <p className="text-xs text-muted-foreground">{m.desc}</p>
          </div>
        ))}
      </div>

      {/* Visual Analytics Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-4">
          <h2 className="font-bold text-base">Compound Risk Score Over Time (24h Trend)</h2>
          <div className="h-64 flex items-end justify-between gap-3 pt-8 px-4 border-b border-l pb-2">
            {[45, 52, 48, 65, 88, 92, 70, 55, 60, 42, 38, 50].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  style={{ height: `${h}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    h > 80 ? 'bg-red-500' : h > 60 ? 'bg-amber-500' : 'bg-teal-500'
                  }`}
                ></div>
                <span className="text-[10px] text-muted-foreground font-mono">{i * 2}h</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-4">
          <h2 className="font-bold text-base">Alert Distribution by Hazard Category</h2>
          <div className="space-y-4 pt-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Toxic Gas Breach (CO/H2S)</span>
                <span className="text-teal-400">42%</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-teal-500 w-[42%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Hot Work Permit Conflicts</span>
                <span className="text-amber-500">31%</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 w-[31%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>PPE Boundary Violations</span>
                <span className="text-rose-500">27%</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 w-[27%]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
