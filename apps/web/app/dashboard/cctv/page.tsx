"use client";
import React, { useState, useEffect } from 'react';

export default function CctvPage() {
  const [anomalies, setAnomalies] = useState<Record<string, boolean>>({
    'Zone 1 - Coke Oven Battery': true,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setAnomalies((prev) => ({
        ...prev,
        'Zone 5 - Gas Cleaning Plant': !prev['Zone 5 - Gas Cleaning Plant'],
      }));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const feeds = [
    { zone: 'Zone 1 - Coke Oven Battery', camera: 'CAM-CO-01', type: 'Thermal Vision' },
    { zone: 'Zone 2 - Blast Furnace', camera: 'CAM-BF-02', type: 'Optical RGB' },
    { zone: 'Zone 3 - Steel Melting Shop', camera: 'CAM-SM-03', type: 'High Temp IR' },
    { zone: 'Zone 4 - Raw Material Storage', camera: 'CAM-RM-04', type: 'Wide Field' },
    { zone: 'Zone 5 - Gas Cleaning Plant', camera: 'CAM-GP-05', type: 'Gas Detection IR' },
    { zone: 'Zone 6 - Confined Space Bunker', camera: 'CAM-CS-06', type: 'Low Light Night Vision' },
  ];

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary">CCTV Anomaly Detection Feed</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Simulated feed for demo purposes; production version integrates real CCTV via RTSP + Vision AI
          </p>
        </div>
        <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold rounded-full">
          Live AI Vision Stream (Simulated)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {feeds.map((feed, idx) => {
          const hasAnomaly = anomalies[feed.zone];
          return (
            <div key={idx} className="rounded-2xl border bg-card overflow-hidden shadow-sm space-y-3 relative group">
              <div className="aspect-video bg-neutral-900 relative flex items-center justify-center overflow-hidden">
                {/* Simulated Camera Scanline FX */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-teal-500/5 to-transparent animate-pulse pointer-events-none"></div>

                <div className="text-center p-4">
                  <div className="text-4xl mb-2">📹</div>
                  <p className="text-xs font-mono text-neutral-400">{feed.camera} • {feed.type}</p>
                </div>

                {hasAnomaly && (
                  <div className="absolute top-3 left-3 right-3 bg-red-600/90 text-white p-2.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg animate-bounce">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                    <span>ANOMALY: Unauthorized Zone Entry Detected</span>
                  </div>
                )}

                <div className="absolute bottom-2 right-2 text-[10px] font-mono text-white/60 bg-black/60 px-2 py-0.5 rounded">
                  REC • 30 FPS
                </div>
              </div>

              <div className="p-4 pt-1 flex justify-between items-center text-xs">
                <span className="font-bold text-foreground">{feed.zone}</span>
                <span className={`font-semibold ${hasAnomaly ? 'text-red-500' : 'text-teal-400'}`}>
                  {hasAnomaly ? '⚠️ Alert Active' : '✓ Normal'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
