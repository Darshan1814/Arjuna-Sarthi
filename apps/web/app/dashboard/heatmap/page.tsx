"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function HeatmapPage() {
  const [zones, setZones] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data: zData } = await supabase.from('plant_zones').select('*');
      if (zData) setZones(zData);

      const { data: wData } = await supabase.from('workers').select('*, profiles(full_name)');
      if (wData) setWorkers(wData);
    };
    fetchData();
  }, []);

  const getZoneColor = (hazard: string) => {
    if (hazard.includes('Toxic Gas')) return 'fill-red-500/40 stroke-red-500';
    if (hazard.includes('Molten Metal')) return 'fill-orange-500/40 stroke-orange-500';
    if (hazard.includes('Asphyxiation')) return 'fill-yellow-500/40 stroke-yellow-500';
    return 'fill-green-500/20 stroke-green-500';
  };

  return (
    <div className="p-8 space-y-6 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Geospatial Safety Heatmap</h1>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500/40"></span> High Risk</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-500/40"></span> Medium Risk</div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500/40"></span> Low Risk</div>
        </div>
      </div>
      
      <div className="flex-1 rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden relative flex items-center justify-center p-8">
        <svg viewBox="-50 -50 450 350" className="w-full h-full max-h-[700px] drop-shadow-md">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" className="text-muted-foreground/10" strokeWidth="1"/>
          </pattern>
          <rect width="450" height="350" x="-50" y="-50" fill="url(#grid)" />

          {zones.map((zone) => {
            const pointsStr = zone.polygon.map((p: number[]) => `${p[0]},${p[1]}`).join(' ');
            return (
              <g key={zone.id} className="group cursor-pointer transition-all">
                <polygon 
                  points={pointsStr} 
                  className={`${getZoneColor(zone.hazard_classification)} stroke-2 transition-all duration-300 group-hover:brightness-125`}
                />
                <text 
                  x={zone.polygon[0][0] + 50} 
                  y={zone.polygon[0][1] + 50} 
                  textAnchor="middle" 
                  className="text-xs font-bold fill-foreground opacity-80 pointer-events-none drop-shadow-md"
                >
                  {zone.name}
                </text>
              </g>
            );
          })}

          {workers.map((worker) => {
            if (!worker.last_location) return null;
            const { lat, lng } = worker.last_location;
            return (
              <g key={worker.id} transform={`translate(${lng}, ${lat})`}>
                <circle cx="0" cy="0" r="4" className={worker.ppe_compliant ? 'fill-teal-500' : 'fill-red-500 animate-ping'} />
                <circle cx="0" cy="0" r="4" className={worker.ppe_compliant ? 'fill-teal-500' : 'fill-red-500'} />
                <text x="8" y="4" className="text-[8px] fill-foreground font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  {worker.profiles?.full_name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="absolute bottom-4 left-4 p-4 bg-background/80 backdrop-blur-sm border rounded-md shadow-lg w-64">
          <h3 className="font-semibold mb-2">Live Status</h3>
          <p className="text-sm">Active Zones: {zones.length}</p>
          <p className="text-sm">Workers Tracked: {workers.length}</p>
        </div>
      </div>
    </div>
  );
}
