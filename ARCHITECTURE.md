# Architecture - Arjuna Sarthi

## Overview
Arjuna Sarthi is an AI-powered industrial safety intelligence platform designed for zero-harm operations, utilizing a monorepo structure (Turborepo + pnpm) that houses a Next.js dashboard and a Chrome Extension. The entire system is backed by Supabase and heavily relies on Groq for LLM reasoning and Serper for web search.

## Block Diagram

```mermaid
graph TD
    subgraph Data Sources
      S[IoT Sensors] -->|Realtime| B[Supabase Postgres]
      P[Permit System] --> B
      C[CCTV/Anomalies] --> B
      M[Maintenance] --> B
    end

    subgraph Backend Core
      B --> RE[Risk Engine - Rules]
      RE --> G[Groq API - LLM Reasoning]
      G --> A[Alerts & Audit Trail]
    end

    subgraph Presentation Layer
      B <--> N[Next.js Dashboard - 20 Features]
      B <--> E[Chrome Extension - Orbit UI]
    end

    subgraph Intelligence
      N <--> F[Friday Voice Assistant]
      E <--> F
      F --> G
      F --> Se[Serper API - Web Search]
    end
```

## Key Components
1. **Next.js Dashboard**: The central command center, containing all 20 features (Heatmap, Incident RAG, Analytics).
2. **Supabase**: Handles Auth, Postgres database, Realtime subscriptions, and Edge Functions.
3. **Groq**: The sole LLM provider, used for all reasoning (compound risk explanations, Friday conversational turns, report generation).
4. **Serper**: The search engine API used for regulatory lookup and news tracking.
5. **Friday**: Ambient voice assistant using Web Speech API/SpeechSynthesis.
6. **Chrome Extension**: The field-facing companion with an "Orbit" UI.
