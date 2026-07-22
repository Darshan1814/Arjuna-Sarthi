"use client";
import React, { useState } from 'react';

export default function SimulationPage() {
  const [zone, setZone] = useState('Zone 1 - Coke Oven Battery');
  const [scenario, setScenario] = useState('Gas sensor reading rises 25% during active hot-work permit while valve maintenance is in progress');
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const runSimulation = async () => {
    setSimulating(true);
    setResult(null);

    try {
      const res = await fetch('/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an industrial risk scenario simulator. Simulate the hypothetical change in plant conditions and narrate the cascading risk implications, estimated compound risk score change, and recommended preventive action.',
            },
            {
              role: 'user',
              content: `Zone: ${zone}\nHypothetical Change: ${scenario}`,
            },
          ],
          opts: { model: 'reasoning' },
        }),
      });

      const data = await res.json();
      setResult(data.result);
    } catch (err) {
      setResult('Failed to run simulation.');
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">What-If Risk Scenario Simulator</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Simulate hypothetical operational changes and narrate cascading safety implications using Groq AI
        </p>
      </div>

      <div className="p-6 rounded-2xl border bg-card shadow-sm space-y-4">
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase">Target Zone</label>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value)}
            className="w-full mt-1 p-3 rounded-lg border bg-background text-sm font-medium"
          >
            <option value="Zone 1 - Coke Oven Battery">Zone 1 - Coke Oven Battery</option>
            <option value="Zone 2 - Blast Furnace">Zone 2 - Blast Furnace</option>
            <option value="Zone 3 - Steel Melting Shop">Zone 3 - Steel Melting Shop</option>
            <option value="Zone 5 - Gas Cleaning Plant">Zone 5 - Gas Cleaning Plant</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase">Hypothetical Condition Change</label>
          <textarea
            rows={3}
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="w-full mt-1 p-3 rounded-lg border bg-background text-sm font-medium"
            placeholder="Describe hypothetical scenario..."
          />
        </div>

        <button
          onClick={runSimulation}
          disabled={simulating}
          className="w-full py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl shadow-lg transition-colors text-sm"
        >
          {simulating ? 'Simulating Cascading Risk with Groq...' : '⚡ Run What-If Simulation'}
        </button>
      </div>

      {result && (
        <div className="p-6 rounded-2xl border bg-card shadow-xl space-y-3">
          <h2 className="font-bold text-base text-teal-400 uppercase tracking-wider">Groq Cascading Risk Simulation Narrative</h2>
          <div className="text-sm leading-relaxed text-foreground whitespace-pre-wrap font-sans bg-background/50 p-4 rounded-xl border">
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
