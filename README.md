# 🌟 AI Resume Studio — SaaS Architect Engine

AI Resume Studio is a premium, high-fidelity SaaS development workspace built to help candidates assemble ATS-optimized professional documents, launch live responsive portfolio websites, dynamically tailor experience vectors using Gemini AI, and manage secure revision checkpoints.

---

## ✨ Enterprise Product Features

- **Professional Importer (LinkedIn & Raw PDF Parser)**: Seamlessly extract raw experience and project parameters of any existing PDF or profile string using Gemini model drivers.
- **Supabase OAuth Segment Sandbox**: A mock single-tap LinkedIn Connect gateway triggering a secure Supabase user session configuration. Seamlessly maps resume state storage parameters into dedicated SQL database partitions using Row-Level Security templates.
- **Multimodal Resilient Layouts**: Instant interactive stylesheet toggle supporting **Classic Serif Elegance**, **Neo-Grotesk Modern Sans**, and **Monospace Engineer Spec**.
- **Public Developer Portfolios**: One-click whitelabel deployment of personal websites featuring live status counters, customized color swooshes, and customized DNS domain mappings.
- **Version Control History**: Robust save-point database snapshotting allowing developers to rollback state sequences safely.
- **ATS Keyword Optimizer**: Cognitive keyword gap analysis matching qualifications against modern full-stack enterprise requirements.

---

## 🏗️ Architectural Tech Stack

- **User Interface**: React 18+ with Vite (Functional components with robust debounced state persistence).
- **Executive Styling**: Tailwind CSS with custom Swiss-modern spacing parameters, glowing gradients, and high-contrasting glassmorphic dark slates to eliminate visual bloat.
- **Typography Suite**: *Inter* (UI hierarchy), *Space Grotesk* (Display metrics), and *JetBrains Mono* (Code-aligned structural tokens).
- **Core Cognitive Layer**: Google Gemini API (`gemini-2.5-flash`) powering resume optimization analysis.

---

## 📁 System Document Index

For deep architectural reviews, we maintain comprehensive system manuals in the `docs/` index:
1. **[System Architecture](docs/ARCHITECTURE.md)**: Conceptual diagram of cloud ingress pipelines, data security layers, and cognitive flow parameters.
2. **[Database Schemas](docs/SCHEMA.sql)**: Production-ready Postgres DDL blueprints equipped with Row-Level Security (RLS) and automated backup trigger mechanisms.
3. **[Tacit Roadmaps](docs/ROADMAP.md)**: Feature release tracks covering cloud deployment steps, payment configurations, and security audits.

---

## 🛠️ Local Development & Quickstart

### 1. Warm-Up Dependencies
Install necessary packages securely from root package manifest:
```bash
npm install
```

### 2. Configure Local Secrets
Populate your authorization key inside your local environment:
```bash
GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Launch Development Instance
Boot up the fast local compilation dev server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the live dashboard immediately.
