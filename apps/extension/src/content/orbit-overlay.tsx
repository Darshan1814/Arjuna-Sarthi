import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MessageCircle, Map, AlertTriangle, FileText, LayoutDashboard, Search } from 'lucide-react';
import '../globals.css'; // Assuming Tailwind is configured

function OrbitOverlay() {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <div className={`relative transition-all duration-300 ${expanded ? 'scale-100' : 'scale-0'} origin-center`}>
         {/* Satellites positioned circularly */}
         <div className="absolute -top-16 -left-16 bg-card border p-2 rounded-full cursor-pointer hover:bg-muted" title="Risk Check">
            <Map size={20} className="text-primary" />
         </div>
         <div className="absolute -top-24 left-4 bg-card border p-2 rounded-full cursor-pointer hover:bg-muted" title="Ask Friday">
            <MessageCircle size={20} className="text-teal-500" />
         </div>
         <div className="absolute -top-16 left-24 bg-card border p-2 rounded-full cursor-pointer hover:bg-muted" title="Log Near Miss">
            <AlertTriangle size={20} className="text-orange-500" />
         </div>
         <div className="absolute top-4 -left-24 bg-card border p-2 rounded-full cursor-pointer hover:bg-muted" title="Regulatory Lookup">
            <Search size={20} className="text-blue-500" />
         </div>
         <div className="absolute top-4 left-32 bg-card border p-2 rounded-full cursor-pointer hover:bg-muted" title="Open Dashboard">
            <LayoutDashboard size={20} className="text-primary" />
         </div>
      </div>
      
      {/* Central Orb */}
      <div 
        className="relative w-14 h-14 rounded-full border-2 border-teal-500 bg-background flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 transition-transform"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="w-8 h-8 rounded-full bg-teal-500 opacity-20 animate-pulse"></div>
        <div className="absolute w-3 h-3 rounded-full bg-teal-400"></div>
      </div>
    </div>
  );
}

// Inject into page
const container = document.createElement('div');
container.id = 'arjuna-sarthi-orbit';
document.body.appendChild(container);
const root = createRoot(container);
root.render(<OrbitOverlay />);
