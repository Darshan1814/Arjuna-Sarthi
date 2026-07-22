"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function SensorsPage() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [readings, setReadings] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const fetchSensors = async () => {
      const { data: sData } = await supabase.from('sensors').select('*, plant_zones(name)');
      if (sData) setSensors(sData);

      const { data: rData } = await supabase
        .from('sensor_readings')
        .select('*')
        .order('reading_at', { ascending: false })
        .limit(300);

      if (rData) {
        const grouped: Record<string, any[]> = {};
        rData.forEach((r) => {
          if (!grouped[r.sensor_id]) grouped[r.sensor_id] = [];
          if (grouped[r.sensor_id].length < 20) grouped[r.sensor_id].unshift(r);
        });
        setReadings(grouped);
      }
    };
    fetchSensors();

    const channel = supabase
      .channel('sensor_readings')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sensor_readings' },
        (payload) => {
          setReadings((prev) => {
            const sid = payload.new.sensor_id;
            const updated = [...(prev[sid] || []), payload.new];
            if (updated.length > 20) updated.shift();
            return { ...prev, [sid]: updated };
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const renderSparkline = (sensorId: string, min: number, max: number) => {
    const data = readings[sensorId] || [];
    if (data.length === 0) return <div className="text-xs text-muted-foreground">No data</div>;

    const pts = data
      .map((d, i) => {
        const x = (i / 19) * 100;
        const range = max - min || max;
        const normalizedY = Math.max(0, Math.min(30, 30 - ((d.value - min + range / 2) / (range * 2)) * 30));
        return `${x},${normalizedY}`;
      })
      .join(' ');

    const currentVal = data[data.length - 1].value;
    const isBreached = currentVal < min || currentVal > max;

    return (
      <svg width="100" height="30" className="overflow-visible">
        <polyline
          points={pts}
          fill="none"
          stroke={isBreached ? '#ef4444' : '#10b981'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-primary">Live Sensor Grid</h1>

      <div className="rounded-md border">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-6 py-4 font-medium">Tag Code</th>
              <th className="px-6 py-4 font-medium">Zone</th>
              <th className="px-6 py-4 font-medium">Type</th>
              <th className="px-6 py-4 font-medium">Current Reading</th>
              <th className="px-6 py-4 font-medium">Trend (Last 20)</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sensors.map((s) => {
              const currentData = readings[s.id]?.[readings[s.id]?.length - 1];
              const val = currentData?.value;
              const isBreached = val !== undefined && (val < s.safe_min || val > s.safe_max);

              return (
                <tr key={s.id} className={`bg-card hover:bg-muted/50 transition-colors ${isBreached ? 'bg-destructive/10' : ''}`}>
                  <td className="px-6 py-4 font-mono font-medium">{s.tag_code}</td>
                  <td className="px-6 py-4 text-muted-foreground">{s.plant_zones?.name}</td>
                  <td className="px-6 py-4 capitalize">{s.sensor_type}</td>
                  <td className={`px-6 py-4 font-bold text-lg ${isBreached ? 'text-destructive' : 'text-teal-500'}`}>
                    {val !== undefined ? Number(val).toFixed(2) : '--'}{' '}
                    <span className="text-xs font-normal text-muted-foreground ml-1">{s.unit}</span>
                  </td>
                  <td className="px-6 py-4">{renderSparkline(s.id, s.safe_min, s.safe_max)}</td>
                  <td className="px-6 py-4">
                    {isBreached ? (
                      <span className="px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-md animate-pulse">
                        BREACH
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-green-500/20 text-green-700 dark:text-green-400 text-xs font-bold rounded-md">
                        NORMAL
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
