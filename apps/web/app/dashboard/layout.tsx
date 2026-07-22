import Link from 'next/link';
import ThemeToggle from '../../components/theme/ThemeToggle';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { href: '/dashboard', label: 'Command Dashboard' },
    { href: '/dashboard/risk-engine', label: 'Compound Risk Engine' },
    { href: '/dashboard/heatmap', label: 'Geospatial Safety Heatmap' },
    { href: '/dashboard/incidents', label: 'Incident Pattern RAG' },
    { href: '/dashboard/permits', label: 'Digital Permit Agent' },
    { href: '/dashboard/emergency', label: 'Emergency Orchestrator', alert: true },
    { href: '/dashboard/compliance', label: 'Compliance Audit Agent' },
    { href: '/dashboard/shift-logs', label: 'Shift Handover' },
    { href: '/dashboard/worker-tracking', label: 'Worker & PPE Tracking' },
    { href: '/dashboard/sensors', label: 'Live Sensor Grid' },
    { href: '/dashboard/cctv', label: 'CCTV Anomaly Feed' },
    { href: '/dashboard/near-miss', label: 'Near-Miss Agent' },
    { href: '/dashboard/regulatory', label: 'Regulatory Live Tracker' },
    { href: '/dashboard/maintenance', label: 'Predictive Maintenance' },
    { href: '/dashboard/training', label: 'Worker Training Gaps' },
    { href: '/dashboard/audit-trail', label: 'Immutable Audit Trail' },
    { href: '/dashboard/reports', label: 'Regulatory Reports' },
    { href: '/dashboard/analytics', label: 'Executive Analytics' },
    { href: '/dashboard/simulation', label: 'What-If Risk Simulator' },
    { href: '/dashboard/friday', label: 'Friday Voice Assistant', highlight: true },
  ];

  return (
    <div className="min-h-screen flex w-full">
      <aside className="w-64 border-r bg-card flex flex-col shrink-0">
        <div className="p-5 border-b flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-teal-500 to-amber-500 bg-clip-text text-transparent">
              Arjuna Sarthi
            </h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-0.5">
              Zero-Harm Intelligence
            </p>
          </div>
          <ThemeToggle />
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto text-xs">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded-md font-medium transition-colors ${
                item.alert
                  ? 'text-red-500 hover:bg-red-500/10 font-bold'
                  : item.highlight
                  ? 'text-teal-400 bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 font-semibold mt-3'
                  : 'text-foreground/80 hover:bg-accent hover:text-foreground'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 relative bg-background overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
