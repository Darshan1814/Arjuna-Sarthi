-- ENUMS
create type user_role as enum ('safety_officer','plant_admin','field_worker');
create type risk_level as enum ('low','medium','high','critical');
create type permit_status as enum ('draft','pending','approved','active','closed','flagged');
create type alert_status as enum ('open','acknowledged','resolved','false_positive');

-- CORE TABLES
create table profiles (
  id uuid references auth.users primary key,
  full_name text,
  role user_role not null default 'field_worker',
  plant_zone text,
  phone text,
  language_pref text default 'en',
  created_at timestamptz default now()
);

create table plant_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  zone_type text, -- e.g. 'coke_oven','confined_space','storage'
  polygon jsonb not null, -- geojson-like coordinates for SVG/leaflet overlay
  hazard_classification text,
  created_at timestamptz default now()
);

create table sensors (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  sensor_type text not null, -- 'gas','temperature','pressure','vibration'
  tag_code text not null,
  unit text,
  safe_min numeric,
  safe_max numeric,
  created_at timestamptz default now()
);

create table sensor_readings (
  id bigint generated always as identity primary key,
  sensor_id uuid references sensors(id),
  value numeric not null,
  reading_at timestamptz default now()
);

create table permits (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  permit_type text not null, -- 'hot_work','confined_space','electrical','excavation'
  status permit_status default 'draft',
  issued_to text,
  issued_by uuid references profiles(id),
  valid_from timestamptz,
  valid_to timestamptz,
  raw_text text,
  ai_flags jsonb default '[]',
  created_at timestamptz default now()
);

create table shift_logs (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  shift_name text,
  handover_notes text,
  reported_by uuid references profiles(id),
  ai_summary text,
  created_at timestamptz default now()
);

create table incidents (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  severity risk_level,
  description text,
  root_cause text,
  regulatory_refs jsonb default '[]',
  created_at timestamptz default now()
);

create table near_miss_reports (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  reported_by uuid references profiles(id),
  description text,
  ai_pattern_tags jsonb default '[]',
  created_at timestamptz default now()
);

create table alerts (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  alert_type text, -- 'compound_risk','permit_conflict','cctv_anomaly','sensor_breach'
  risk_level risk_level not null,
  status alert_status default 'open',
  title text not null,
  description text,
  source_refs jsonb default '{}',
  created_at timestamptz default now(),
  resolved_at timestamptz
);

create table workers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id),
  current_zone_id uuid references plant_zones(id),
  ppe_compliant boolean default true,
  last_location jsonb,
  updated_at timestamptz default now()
);

create table maintenance_records (
  id uuid primary key default gen_random_uuid(),
  zone_id uuid references plant_zones(id),
  equipment_tag text,
  maintenance_type text,
  status text,
  scheduled_at timestamptz,
  completed_at timestamptz,
  notes text
);

create table training_records (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid references workers(id),
  training_name text,
  completed_at date,
  expires_at date,
  required_for_zone_types text[]
);

create table compliance_documents (
  id uuid primary key default gen_random_uuid(),
  title text,
  standard text, -- 'OISD','DGMS','Factory Act'
  content text,
  source_url text,
  ingested_at timestamptz default now()
);

create table audit_trail (
  id bigint generated always as identity primary key,
  actor_id uuid references profiles(id),
  action text,
  entity_type text,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz default now()
);

create table friday_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  transcript jsonb default '[]',
  language text default 'en',
  created_at timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
alter table plant_zones enable row level security;
alter table sensors enable row level security;
alter table sensor_readings enable row level security;
alter table permits enable row level security;
alter table shift_logs enable row level security;
alter table incidents enable row level security;
alter table near_miss_reports enable row level security;
alter table alerts enable row level security;
alter table workers enable row level security;
alter table maintenance_records enable row level security;
alter table training_records enable row level security;
alter table compliance_documents enable row level security;
alter table audit_trail enable row level security;
alter table friday_conversations enable row level security;

create policy "read all authenticated" on profiles for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on plant_zones for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on sensors for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on sensor_readings for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on permits for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on shift_logs for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on incidents for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on near_miss_reports for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on alerts for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on workers for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on maintenance_records for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on training_records for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on compliance_documents for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on audit_trail for select using (auth.role() = 'authenticated');
create policy "read all authenticated" on friday_conversations for select using (auth.role() = 'authenticated');

-- Additional policies for writes
-- Note: single tenant hackathon demo, simplified policies.
-- In reality we'd restrict write access to safety_officer/plant_admin, but here we allow authenticated to insert for ease of demoing.
create policy "insert all authenticated" on permits for insert with check (auth.role() = 'authenticated');
create policy "update all authenticated" on permits for update using (auth.role() = 'authenticated');

create policy "insert all authenticated" on alerts for insert with check (auth.role() = 'authenticated');
create policy "update all authenticated" on alerts for update using (auth.role() = 'authenticated');

create policy "insert all authenticated" on near_miss_reports for insert with check (auth.role() = 'authenticated');
create policy "insert all authenticated" on shift_logs for insert with check (auth.role() = 'authenticated');

create policy "insert all authenticated" on friday_conversations for insert with check (auth.role() = 'authenticated');
create policy "update all authenticated" on friday_conversations for update using (auth.role() = 'authenticated');


-- TRIGGER FOR AUDIT TRAIL
create or replace function log_audit() returns trigger as $$
begin
  insert into audit_trail (actor_id, action, entity_type, entity_id, metadata)
  values (
    -- fallback to a default UUID if not set in session for hackathon demo
    coalesce((current_setting('request.jwt.claims', true)::jsonb ->> 'sub')::uuid, '00000000-0000-0000-0000-000000000000'::uuid),
    TG_OP,
    TG_TABLE_NAME,
    NEW.id,
    row_to_json(NEW)
  );
  return NEW;
end;
$$ language plpgsql security definer;

create trigger audit_permits_insert after insert on permits for each row execute procedure log_audit();
create trigger audit_permits_update after update on permits for each row execute procedure log_audit();
create trigger audit_alerts_insert after insert on alerts for each row execute procedure log_audit();
create trigger audit_alerts_update after update on alerts for each row execute procedure log_audit();

-- REALTIME
drop publication if exists supabase_realtime;
create publication supabase_realtime;
alter publication supabase_realtime add table sensor_readings;
alter publication supabase_realtime add table alerts;
alter publication supabase_realtime add table permits;
alter publication supabase_realtime add table workers;
