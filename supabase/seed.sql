-- Seed profiles (Users)
-- Assuming we use default UUIDs for demo
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'safety@arjunasarthi.com'),
  ('22222222-2222-2222-2222-222222222222', 'admin@arjunasarthi.com'),
  ('33333333-3333-3333-3333-333333333333', 'worker@arjunasarthi.com')
on conflict do nothing;

insert into profiles (id, full_name, role, plant_zone, phone, language_pref) values
  ('11111111-1111-1111-1111-111111111111', 'Arjun Sharma', 'safety_officer', 'All', '+919876543210', 'en'),
  ('22222222-2222-2222-2222-222222222222', 'Priya Patel', 'plant_admin', 'All', '+919876543211', 'en'),
  ('33333333-3333-3333-3333-333333333333', 'Raju Verma', 'field_worker', 'Coke Oven Battery', '+919876543212', 'hi')
on conflict do nothing;

-- 6 Plant Zones
insert into plant_zones (id, name, zone_type, polygon, hazard_classification) values
  ('a0000000-0000-0000-0000-000000000001', 'Coke Oven Battery', 'coke_oven', '[[0,0],[0,100],[100,100],[100,0]]'::jsonb, 'High Temperature, Toxic Gas (CO)'),
  ('a0000000-0000-0000-0000-000000000002', 'Blast Furnace', 'furnace', '[[100,0],[100,100],[200,100],[200,0]]'::jsonb, 'Extreme Heat, Pressure'),
  ('a0000000-0000-0000-0000-000000000003', 'Steel Melting Shop', 'melting_shop', '[[200,0],[200,100],[300,100],[300,0]]'::jsonb, 'Molten Metal, Radiant Heat'),
  ('a0000000-0000-0000-0000-000000000004', 'Raw Material Storage', 'storage', '[[0,100],[0,200],[100,200],[100,100]]'::jsonb, 'Dust, Falling Objects'),
  ('a0000000-0000-0000-0000-000000000005', 'Gas Cleaning Plant', 'gas_plant', '[[100,100],[100,200],[200,200],[200,100]]'::jsonb, 'Toxic Gas, Flammable'),
  ('a0000000-0000-0000-0000-000000000006', 'Confined Space Bunker', 'confined_space', '[[200,100],[200,200],[300,200],[300,100]]'::jsonb, 'Asphyxiation, Entrapment')
on conflict do nothing;

-- 15+ Sensors
insert into sensors (id, zone_id, sensor_type, tag_code, unit, safe_min, safe_max) values
  -- Coke Oven (Zone 1)
  ('s0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'gas', 'CO_SENS_01', 'ppm', 0, 50),
  ('s0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'temperature', 'TEMP_CO_01', 'C', 0, 1100),
  ('s0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'pressure', 'PRES_CO_01', 'bar', 1.0, 3.5),
  -- Blast Furnace (Zone 2)
  ('s0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'temperature', 'TEMP_BF_01', 'C', 0, 1500),
  ('s0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 'gas', 'CO_SENS_02', 'ppm', 0, 50),
  ('s0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000002', 'pressure', 'PRES_BF_01', 'bar', 1.0, 5.0),
  -- Steel Melting (Zone 3)
  ('s0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000003', 'temperature', 'TEMP_SM_01', 'C', 0, 1600),
  ('s0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000003', 'vibration', 'VIB_SM_01', 'mm/s', 0, 15),
  -- Storage (Zone 4)
  ('s0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000004', 'particulate', 'DUST_01', 'mg/m3', 0, 10),
  ('s0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000004', 'vibration', 'VIB_CV_01', 'mm/s', 0, 10),
  -- Gas Plant (Zone 5)
  ('s0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000005', 'gas', 'CO_SENS_03', 'ppm', 0, 30),
  ('s0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000005', 'gas', 'H2S_SENS_01', 'ppm', 0, 10),
  ('s0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000005', 'pressure', 'PRES_GP_01', 'bar', 1.0, 2.5),
  -- Bunker (Zone 6)
  ('s0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000006', 'gas', 'O2_SENS_01', '%', 19.5, 23.5),
  ('s0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000006', 'gas', 'CO_SENS_04', 'ppm', 0, 30)
on conflict do nothing;

-- Generate 500 baseline sensor readings using generate_series (random but safe values)
insert into sensor_readings (sensor_id, value, reading_at)
select
  s.id,
  case 
    when s.sensor_type = 'gas' and s.unit = '%' then 20.9 + (random() * 0.5 - 0.25)
    when s.sensor_type = 'gas' then (s.safe_max * 0.2) + (random() * s.safe_max * 0.3)
    when s.sensor_type = 'temperature' then (s.safe_max * 0.7) + (random() * s.safe_max * 0.1)
    when s.sensor_type = 'pressure' then (s.safe_min) + (random() * (s.safe_max - s.safe_min) * 0.5)
    else random() * s.safe_max * 0.5
  end,
  now() - ((500 - seq) * interval '5 minutes')
from sensors s
cross join generate_series(1, 40) as seq;

-- Engineered Compound Risk Scenario in Coke Oven Battery
-- 1. Active hot-work permit
insert into permits (id, zone_id, permit_type, status, issued_to, issued_by, valid_from, valid_to, raw_text) values
  ('p0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'hot_work', 'active', 'Raju Verma', '11111111-1111-1111-1111-111111111111', now() - interval '2 hours', now() + interval '4 hours', 'Welding repair on gas pipeline flange.')
on conflict do nothing;

-- 2. Maintenance record in progress
insert into maintenance_records (id, zone_id, equipment_tag, maintenance_type, status, scheduled_at) values
  ('m0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'VALVE_402', 'preventive', 'in_progress', now() - interval '1 hour')
on conflict do nothing;

-- 3. Rising gas reading in the same zone (breaching safe_max 50ppm)
insert into sensor_readings (sensor_id, value, reading_at) values
  ('s0000000-0000-0000-0000-000000000001', 55.2, now() - interval '2 minutes'),
  ('s0000000-0000-0000-0000-000000000001', 62.4, now() - interval '1 minute'),
  ('s0000000-0000-0000-0000-000000000001', 71.0, now());

-- Seed additional data
insert into incidents (zone_id, severity, description, root_cause) values
  ('a0000000-0000-0000-0000-000000000005', 'high', 'Gas leak in scrubber unit', 'Corroded valve seal'),
  ('a0000000-0000-0000-0000-000000000002', 'medium', 'Burn injury during slag tapping', 'Inadequate PPE');

insert into near_miss_reports (zone_id, reported_by, description) values
  ('a0000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'Worker spotted walking past active welding zone without safety glasses.'),
  ('a0000000-0000-0000-0000-000000000006', '33333333-3333-3333-3333-333333333333', 'O2 monitor battery died during confined space entry prep.');

insert into compliance_documents (title, standard, content, source_url) values
  ('OISD-116: Fire Protection Facilities', 'OISD', 'Summary of fire protection layout requirements for steel and heavy industries...', 'https://example.com/oisd-116'),
  ('Factory Act Section 36', 'Factory Act', 'Precautions against dangerous fumes. No person shall enter any chamber, tank, vat, pit, pipe, flue or other confined space...', 'https://example.com/factories-act-1948');

insert into workers (id, profile_id, current_zone_id, ppe_compliant, last_location) values
  ('w0000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333', 'a0000000-0000-0000-0000-000000000001', true, '{"lat":50, "lng":50}'::jsonb);
