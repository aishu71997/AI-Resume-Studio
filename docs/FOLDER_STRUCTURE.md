# Production Folder Structure: Next.js 15 App Router

This file models the complete Next.js 15 production-ready folder directory structure, organizing features cleanly to ensure scalability, ease of development, and maintainability.

```
ai-resume-studio/
├── .env.example                 # Declared environment variables blueprints
├── .gitignore                   # Excluded build modules and folders
├── middleware.ts                # Next.js global token auth security guards
├── next.config.js               # Next.js custom domain routing hooks
├── package.json                 # Dependency version locks
├── postcss.config.js            # Tailwind compile alignments
├── tailwind.config.ts           # CSS style extension tokens
├── tsconfig.json                # TypeScript strict rules configurations
│
├── app/                         # APP ROUTER PATTERNS
│   ├── layout.tsx               # Root static shell, Global HTML head
│   ├── page.tsx                 # SaaS Landing Page (Visual Features & CTA)
│   ├── providers.tsx            # Providers wrapper (QueryClient, Theme, AuthContext)
│   │
│   ├── auth/                    # AUTHENTICATION ROUTING GROUP
│   │   ├── login/               # SignIn flow
│   │   │   └── page.tsx
│   │   ├── signup/              # SignUp registration
│   │   │   └── page.tsx
│   │   └── forgot-password/     # Password recoveries
│   │       └── page.tsx
│   │
│   ├── dashboard/               # CUSTOMER DASHBOARD SHELL
│   │   ├── page.tsx             # Lists Saved Resumes and Saved Portfolios
│   │   └── layout.tsx           # Side layout navigation panels
│   │
│   ├── editor/                  # INTERACTIVE BUILDER STUDIO
│   │   ├── [id]/                # Multi-Step resume editing routes
│   │   │   └── page.tsx
│   │   └── page.tsx             # Auto router helper route
│   │
│   ├── portfolio/               # PORTFOLIO WORKBENCH
│   │   ├── page.tsx             # Selection templates
│   │   ├── [slug]/              # Public dynamic rendering static views
│   │   │   └── page.tsx
│   │   └── customizer/          # Client theme customization
│   │       └── page.tsx
│   │
│   └── api/                     # SERVERLESS HTTP BACKEND CHANNELS
│       ├── ai/                  # COGNITIVE ENGINE WRAPPERS (Gemini Integration)
│       │   ├── summary/         # Generates summaries from items
│       │   ├── rewrite/         # Dynamic verb replacements
│       │   ├── grammar/         # Proofreading engine
│       │   ├── ats/             # Resume ATS analyzer & suggestions
│       │   └── suggest-skills/  # Analyzes resume & uncovers technical gaps
│       │
│       └── webhooks/            # THIRD-PARTY CALLBACK HANDLERS
│           └── stripe/          # Listens for direct payments, modifies plan levels
│
├── components/                  # REUSABLE PRESENTATION ENGINE
│   ├── ui/                      # SHADCN COMPONENT CORES (Strictly Styled)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── select.tsx
│   │   ├── tabs.tsx
│   │   ├── table.tsx
│   │   └── card.tsx
│   │
│   ├── resume/                  # BUILDER PARTS
│   │   ├── ExperienceStep.tsx   # Workplace arrays inputs
│   │   ├── SkillsStep.tsx       # Dynamic skill tags
│   │   ├── PreviewPaper.tsx     # live client document stylesheet
│   │   └── AtsScoreCard.tsx     # Display feedback scores
│   │
│   ├── portfolio/               # PORTFOLIO PAGES INTERNALS
│   │   └── templates/           # Multiple visual styles
│   │       ├── MinimalStark.tsx
│   │       ├── TechTerminal.tsx
│   │       └── RadialAurora.tsx
│   │
│   └── common/                  # GENERIC HELPERS
│       ├── Header.tsx           # Dashboard toolbar
│       ├── Sidebar.tsx          # Drawer options navigation
│       └── LoadingSpinner.tsx   # Unified micro animation statuses
│
├── lib/                         # SHARED SYSTEM INFRASTRUCTURES
│   ├── supabase.ts              # Initializes Supabase Javascript SDK
│   ├── gemini.ts                # Creates GoogleGenAI Client instances
│   ├── utils.ts                 # Standard Tailwind `cn()` helper classes merges
│   └── mock-docs.ts             # Direct references for the architect explorer docs
│
├── store/                       # DESIGN STORE MANAGERS ( Zustand Cache )
│   └── designerStore.ts         # Tracks state edits and changes in real time
│
└── types/                       # TYPING SYSTEM STRUCTURES
    └── index.ts                 # Shared Typescript Interface entities
```
