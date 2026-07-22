# Arjuna Sarthi - AI-Powered Industrial Safety Intelligence Platform

An autonomous, multi-tenant safety intelligence platform built for heavy industries (ET AI Hackathon 2026 - Problem Statement 1).

## 20 Core Features Built
1. **F1**: Unified Risk Command Dashboard
2. **F2**: Compound Risk Detection Engine (Hybrid Rules + LLM)
3. **F3**: Geospatial Safety Heatmap (Leaflet)
4. **F4**: Incident Pattern Intelligence (RAG)
5. **F5**: Digital Permit Intelligence Agent
6. **F6**: Emergency Response Orchestrator
7. **F7**: Quality & Compliance Audit Agent
8. **F8**: Shift Handover Intelligence
9. **F9**: Worker Geolocation & PPE Tracking
10. **F10**: Live Sensor Grid
11. **F11**: CCTV Anomaly Detection Feed (Simulated for Demo)
12. **F12**: Near-Miss Reporting Agent
13. **F13**: Regulatory Live Tracker (OISD/DGMS via Serper)
14. **F14**: Predictive Maintenance-Risk Correlator
15. **F15**: Worker Training Gap Analyzer
16. **F16**: Immutable Action Audit Trail
17. **F17**: Auto-Generated Regulatory Incident Reports
18. **F18**: Executive Risk Analytics & Trends
19. **F19**: What-If Risk Scenario Simulator
20. **F20**: Friday — Full Assistant Experience (Clap to wake, Voice, Groq Reasoning)

## Tech Stack
- **Monorepo**: Turborepo + pnpm
- **Web App**: Next.js 14 (App Router), Tailwind CSS, Zustand, Recharts
- **Extension**: Chrome Extension MV3, React, Vite
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **AI/LLM**: Groq (`llama-3.3-70b-versatile` & `llama-3.1-8b-instant`)
- **Search**: Serper.dev

## Fast Local Setup (10 Minutes)

### Prerequisites
- Node.js (v18+)
- pnpm (`npm install -g pnpm`)
- A Supabase Project
- Groq API Key
- Serper API Key

### 1. Environment Variables
Copy `.env.example` to `.env.local` and fill in your keys. The demo `.env.local` has been pre-seeded with necessary Supabase keys if provided.

### 2. Database Migration & Seed
Using the Supabase CLI, push the schema and seed data to your remote project (or run the scripts manually in the Supabase SQL Editor):
```bash
# In the Supabase SQL editor run:
# 1. supabase/migrations/0001_init.sql
# 2. supabase/seed.sql
```

### 3. Install & Run
```bash
pnpm install
pnpm dev
```
The dashboard will be running at `http://localhost:3000`.

### 4. Chrome Extension
1. Run `pnpm build` in the `apps/extension` folder (or run `pnpm run build` from root).
2. Open Chrome and go to `chrome://extensions/`.
3. Enable "Developer mode".
4. Click "Load unpacked" and select the `apps/extension/dist` folder.
5. The Arjuna Sarthi orbiting UI will now inject into any web page you browse.
