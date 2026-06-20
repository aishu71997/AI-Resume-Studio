-- =====================================================================
-- AI RESUME STUDIO - PRODUCTION DATABASE SCHEMA (POSTGRESQL 16)
-- Target Platform: Supabase / PostgreSQL Managed Server
-- Includes: Relational Constraints, Indexes, Triggers, and Security Rules (RLS)
-- =====================================================================

-- Enable necessary Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- Trigon support for fast fuzzy string matches

-- Clean old structures safely (if migrating)
-- drop table if exists public.portfolio_custom_domains cascade;
-- drop table if exists public.portfolios cascade;
-- drop table if exists public.resume_versions cascade;
-- drop table if exists public.resumes cascade;
-- drop table if exists public.profiles cascade;

-- ==========================================
-- 1. USER PROFILES TABLE (Extensions Auth Sync)
-- ==========================================
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    full_name text active,
    email text unique not null,
    avatar_url text,
    current_plan text default 'free'::text not null check (current_plan in ('free', 'pro', 'enterprise')),
    stripe_customer_id text,
    stripe_subscription_id text
);

comment on table public.profiles is 'Stores user profile metadata tied directly to Supabase Auth system.';

-- ==========================================
-- 2. RESUMES TABLE (Core Document Storage)
-- ==========================================
create table public.resumes (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text default 'Untitled Resume'::text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    
    -- Content schema modeled as deep JSONB objects for dynamic layout alterations
    personal_info jsonb default '{}'::jsonb not null,
    experience jsonb default '[]'::jsonb not null,
    education jsonb default '[]'::jsonb not null,
    skills jsonb default '[]'::jsonb not null,
    projects jsonb default '[]'::jsonb not null,
    certifications jsonb default '[]'::jsonb not null,
    
    -- Aesthetic Preferences
    theme_config jsonb default '{"primaryColor": "#0f172a", "fontFamily": "font-sans", "layout": "classic"}'::jsonb not null,
    is_public boolean default false not null,
    share_slug text unique,
    ats_score integer default 0
);

comment on table public.resumes is 'Stores dynamic user resume configurations and parsed schemas.';

-- ==========================================
-- 3. RESUME VERSIONS TABLE (Incremental Version History)
-- ==========================================
create table public.resume_versions (
    id uuid default gen_random_uuid() primary key,
    resume_id uuid references public.resumes(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    version_label text not null, -- e.g., 'v1.0 - Initial Draft', 'AI Tailored for Netflix'
    
    -- Complete frozen snapshot
    personal_info jsonb not null,
    experience jsonb not null,
    education jsonb not null,
    skills jsonb not null,
    projects jsonb not null,
    certifications jsonb not null,
    theme_config jsonb not null
);

comment on table public.resume_versions is 'Stores full immutable snapshots of user historical edits for direct rollbacks.';

-- ==========================================
-- 4. PORTFOLIOS TABLE (Web Live Portfolios)
-- ==========================================
create table public.portfolios (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    resume_id uuid references public.resumes(id) on delete set null,
    slug text unique not null,
    title text default 'My Professional Portfolio'::text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    
    -- Customizable configurations
    template_id text default 'minimal'::text not null, -- e.g., 'minimal', 'terminal', 'aurora', 'editorial'
    theme_config jsonb default '{"accentColor": "#3b82f6", "darkMode": true, "fontSize": "medium"}'::jsonb not null,
    is_live boolean default false not null,
    social_links jsonb default '{}'::jsonb not null,
    custom_sections jsonb default '[]'::jsonb not null
);

comment on table public.portfolios is 'Stores public-facing personal portfolio websites and configurations.';

-- ==========================================
-- 5. CUSTOM PORTFOLIO DOMAINS TABLE (Domain Mapping)
-- ==========================================
create table public.portfolio_custom_domains (
    id uuid default gen_random_uuid() primary key,
    portfolio_id uuid references public.portfolios(id) on delete cascade not null,
    custom_domain text unique not null,
    is_verified boolean default false not null,
    dns_record_type text default 'CNAME'::text not null,
    dns_target text default 'cname.airesumestudio.com'::text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    ssl_status text default 'pending'::text not null check (ssl_status in ('pending', 'active', 'failed'))
);

comment on table public.portfolio_custom_domains is 'Maps white-labeled DNS mapping for customized portfolio sites.';


-- =====================================================================
-- PERFORMANCE TUNING: DB INDEX STRATEGIES
-- =====================================================================

-- Profile Indexes
create index idx_profiles_stripe on public.profiles(stripe_customer_id);

-- Resume Indexes
create index idx_resumes_user_id on public.resumes(user_id);
create index idx_resumes_share_slug on public.resumes(share_slug);
-- GIN Indexing for powerful dynamic JSON querying on raw resume components
create index idx_resumes_skills_gin on public.resumes using gin (skills);
create index idx_resumes_experience_gin on public.resumes using gin (experience);

-- Version Indexes
create index idx_resume_versions_resume_id on public.resume_versions(resume_id);

-- Portfolio Indexes
create index idx_portfolios_user_id on public.portfolios(user_id);
create index idx_portfolios_slug on public.portfolios(slug);

-- Domain Indexes
create index idx_domains_custom_domain on public.portfolio_custom_domains(custom_domain);


-- =====================================================================
-- ROW-LEVEL SECURITY (RLS) FOR MULTI-TENANCY
-- =====================================================================

-- 1. Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_versions enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_custom_domains enable row level security;

-- 2. Profiles Rules
create policy "Users can view their own profile" on public.profiles
    for select using (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
    for update using (auth.uid() = id);

-- 3. Resumes Rules
create policy "Users can view their own resumes" on public.resumes
    for select using (auth.uid() = user_id or is_public = true);

create policy "Users can modify their own resumes" on public.resumes
    for all using (auth.uid() = user_id);

-- 4. Resume Versions Rules
create policy "Users can access their own resume versions" on public.resume_versions
    for all using (
        exists (
            select 1 from public.resumes r
            where r.id = resume_versions.resume_id and r.user_id = auth.uid()
        )
    );

-- 5. Portfolios Rules
create policy "Anyone can read live portfolios" on public.portfolios
    for select using (is_live = true or auth.uid() = user_id);

create policy "Users can fully manage their portfolios" on public.portfolios
    for all using (auth.uid() = user_id);

-- 6. Domains Rules
create policy "Users can manage portfolio domains" on public.portfolio_custom_domains
    for all using (
        exists (
            select 1 from public.portfolios p
            where p.id = portfolio_custom_domains.portfolio_id and p.user_id = auth.uid()
        )
    );


-- =====================================================================
-- DATABASE TRIGGERS & FUNCTIONS
-- =====================================================================

-- A. Auto-update UPDATED_AT timestamp columns
create or replace function public.set_current_timestamp_updated_at()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language plpgsql;

create trigger handle_profiles_updated_at before update on public.profiles
    for each row execute procedure public.set_current_timestamp_updated_at();

create trigger handle_resumes_updated_at before update on public.resumes
    for each row execute procedure public.set_current_timestamp_updated_at();

create trigger handle_portfolios_updated_at before update on public.portfolios
    for each row execute procedure public.set_current_timestamp_updated_at();


-- B. Auto-sync auth.users creation into public.profiles
create or replace function public.handle_new_auth_user()
returns trigger as $$
begin
    insert into public.profiles (id, email, full_name, avatar_url, current_plan)
    values (
        new.id,
        new.email,
        coalesce(new.raw_user_meta_data->>'full_name', 'Professional User'),
        new.raw_user_meta_data->>'avatar_url',
        'free'
    );
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created after insert on auth.users
    for each row execute procedure public.handle_new_auth_user();
