# Complete Project Architecture: AI Resume Studio

This document defines the high-performance SaaS production architecture for **AI Resume Studio**, implementing a robust, decoupled, and secure modern web architecture.

---

## 1. System Overview & Technology Stack

The platform is designed around a unified **Full-Stack Jamstack Architecture** using **Next.js 15 (App Router)** as the core framework, **Supabase** as the hybrid database and backend-as-a-service (BaaS), and **Google Gemini 3.5** as the primary cognitive intelligence layer engine.

```
       [ Client Browser ] <--- (Client-Side Transitions, Hydrated State) ---> [ Dynamic Portfolios ]
               |
      (HTTPS / WebSockets)
               v
  (Edge DNS & Reverse Proxy: Vercel)
               |
               +---> [ Next.js 15 Frontend Server (Vercel Edge / Node Runtime) ]
               |         |                 |
               |     (Server Actions)    (API Routes / Middleware)
               |         |                 |
               |         v                 v
               |    [ Next.js Server Layer (Auth Contexts, Route Handling) ]
               |         |                       |
               |    (REST/gRPC)               (RPC / SSL)
               |         |                       |
               v         v                       v
      [ Supabase Postgres DB & Storage ]   [ Gemini 3.5 LLM Engine ]
      (Auto-Scale Auth, WAL, RLS, Buckets)  (Structured JSON, Fallback Logic)
```

### Core Technologies
*   **Frontend Framework**: Next.js 15 (App Router) using React 19 (Concurrent Rendering, React Server Components (RSC), Suspense boundaries, and React Server Actions for mutative logic).
*   **Styling**: Tailwind CSS (Utility-first system utilizing strict CSS variables for seamless light/dark system settings).
*   **Components & Accents**: shadcn/ui configured with Radix UI headless primitives for maximum accessibility and screen-reader standards. Smooth animations built with `motion`.
*   **Form Management**: React Hook Form coupled with Zod compiler schema objects for client AND server-side input safety.
*   **Database**: Supabase PostgreSQL (Postgres 16, relational constraints, foreign integrity, indexes, views, and JSONB schemas) with Edge-optimized PostgREST REST APIs.
*   **Cognitive AI Execution Layer**: Google Gemini 3.5 Flash (`gemini-3.5-flash`) for streaming token evaluations, professional rewrite loops, ATS scoring, and schema mapping.
*   **State Engines**: Zustand for core designer editor cache, TanStack Query (React Query) for API endpoints server synchronization, and React State Context for user auth levels.

---

## 2. Server vs. Client Component Boundaries

Next.js 15 leverages Server and Client Component separation to optimize First Contentful Paint (FCP) and Time to Interactive (TTI).

### Server Components (RSC - Default)
RSC handles secure operations, database direct queries, file metadata assemblies, and page-level setups:
*   `app/dashboard/page.tsx`: Resolves active sessions, executes parallel queries for saved resumes and portfolios directly via Supabase client, and outputs optimized HTML.
*   `app/portfolio/[slug]/page.tsx`: Read-only, SEO-optimized portfolio pages loaded directly from Postgres with sub-millisecond edge latency using dynamic cache control or ISR (Incremental Static Regeneration).
*   `app/api/ai/*`: Safe server-side API routing encapsulating the secret `GEMINI_API_KEY` entirely from client-facing inspections.

### Client Components (`"use client"`)
Client Components drive real-time interactions, custom inputs, state syncing, state animations, and dynamic formatting:
*   `components/resume/ResumeDesigner.tsx`: The primary interactive builder workspace. Holds Zustand edit caches, reactive UI panels, drag-and-drop actions, and active styling adjustments.
*   `components/portfolio/LiveCustomizer.tsx`: Manages interactive theme switches, font scaling, color hex inputs, and renders immediate changes into an isolated `<iframe>` window.
*   `components/common/FormWrapper.tsx`: Intercepts client validation schemas (Zod) and triggers inline visual styling feedback before submission.

---

## 3. Data Flow Architecture & Autosave Syncing

Because resume generation involves long, comprehensive text edits, the system utilizes a modern, non-blocking **Autosave Engine** combined with **Debounce State Synchronization** to prevent data loss.

### The Autosave Cycle
1.  **Direct State Update**: User types a single letter in Experience. React Hook Form updates local state instantaneously.
2.  **Debounced Synchronizer**: A custom React Hook (`useDebouncedCallback`) watches state changes and bundles execution after `1000ms` of user inactivity.
3.  **Local Cache Backup**: In parallel, the data is saved immediately to local client-side state (`localStorage` / IndexedDB) as an immediate fail-safe.
4.  **Supabase Server Action Mutator**: The debounced callback signals a Next.js Server Action (`updateResumeData()`) over HTTP.
5.  **RLS Validation & Upsert**: PostgreSQL verifies the request matches the authenticated user token (RLS check) and performs a SQL `UPSERT` against the `resumes` table.
6.  **Optimistic UI Update**: The UI reflects a subtle "Saved to cloud" indicator without forcing any page-wide re-renders or screen locking.

---

## 4. Multi-Step Form Rendering & Zod Validation State

Managing the builder requires robust validations, keeping schemas isolated between sections:

```
                  [ Zod Unified Resume Schema ]
                               |
       +-----------------------+-----------------------+
       |                       |                       |
[ PersonalSchema ]     [ ExperienceSchema ]     [ ProjectsSchema ]
       |                       |                       |
       v                       v                       v
[ Step 1 Forms ]       [ Step 2 Forms ]       [ Step 3 Forms ]
```

Each step handles its own local context validation. Once complete, it merges into the global Zustand storage payload:
*   **Unified Zod Validation Object**: Direct, compile-time interfaces mapping properties such as emails, URLs, dates, and nested arrays (e.g. key achievement bullet items).
*   **Error Prevention**: If a sub-component violates constraints, validation states immediately highlight individual offending fields without resetting inputs on other steps.

---

## 5. Security & Isolation Architecture

AI Resume Studio enforces absolute isolation using enterprise-grade defense models:

*   **OAuth Lifecycle Security**: Authentication utilizes Supabase Auth using native HTTP-Only cookies. Bearer tokens are signed via JWT, preventing Cross-Site Scripting (XSS) extraction.
*   **Cross-Tenant Isolation (RLS)**: Every SQL query executed against PostgreSQL is restricted at the database level by Row-Level Security. Querying coordinates: `auth.uid() = user_id`. Even with dynamic API injections, a rogue user cannot inspect another tenant's file rows.
*   **API Security & Secrets Guard**: All `@google/genai` integrations operate deep server-side. Private keys never compile to client bundle structures.
*   **Custom Portfolio Hosting Security**: To render live custom portfolios, users utilize shared subdomains (`*.airesumestudio.com`). Portfolios are loaded inside sandbox-restricted `<iframe>` elements, filtering scripts, cookies, and local data cross-contaminations.
