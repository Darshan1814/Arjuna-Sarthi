"use client";
import React, { useState, useEffect } from 'react';

export default function RegulatoryPage() {
  const [query, setQuery] = useState('OISD safety circular steel plant 2026');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const fetchRegulatoryNews = async () => {
    setLoading(true);
    setSummary(null);
    try {
      // Step 1: Call Serper proxy route
      const res = await fetch('/api/serper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, type: 'search' }),
      });
      const data = await res.json();
      const items = data.results || [];
      setResults(items);

      // Step 2: Summarize top findings with Groq
      if (items.length > 0) {
        const topSnippets = items.slice(0, 4).map((i: any) => `${i.title}: ${i.snippet}`).join('\n');
        const groqRes = await fetch('/api/groq', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              {
                role: 'system',
                content:
                  'You are a senior regulatory compliance officer. Provide a concise 2-sentence executive summary of these latest industrial safety updates and advisories for steel and heavy chemical plants.',
              },
              {
                role: 'user',
                content: topSnippets,
              },
            ],
            opts: { model: 'fast' },
          }),
        });
        const groqData = await groqRes.json();
        setSummary(groqData.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegulatoryNews();
  }, []);

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-primary">Regulatory Live Tracker</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Live web intelligence for OISD, DGMS, and Factory Act advisories powered by Serper & Groq
        </p>
      </div>

      <div className="p-4 rounded-xl border bg-card flex gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 p-3 rounded-lg border bg-background text-sm font-medium"
          placeholder="Search regulatory advisories..."
        />
        <button
          onClick={fetchRegulatoryNews}
          disabled={loading}
          className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg transition-colors text-sm"
        >
          {loading ? 'Searching Serper API...' : 'Fetch Live Advisories'}
        </button>
      </div>

      {summary && (
        <div className="p-6 rounded-xl border bg-gradient-to-r from-teal-500/10 to-amber-500/10 border-teal-500/30 space-y-2">
          <h3 className="font-bold text-sm text-teal-400 uppercase tracking-wider">Groq AI Regulatory Digest</h3>
          <p className="text-sm leading-relaxed text-foreground">{summary}</p>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Search Results & Direct References</h2>
        {loading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Querying Serper.dev API...</div>
        ) : results.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No recent circulars retrieved.</div>
        ) : (
          results.map((item, idx) => (
            <div key={idx} className="p-5 rounded-xl border bg-card shadow-sm space-y-2">
              <a href={item.link} target="_blank" rel="noreferrer" className="text-base font-bold text-teal-500 hover:underline">
                {item.title}
              </a>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.snippet}</p>
              <div className="text-[10px] text-muted-foreground font-mono">{item.link}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
