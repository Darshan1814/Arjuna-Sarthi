import { createClient } from '@supabase/supabase-js';
import { groqChat } from './groq';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hxumpgqatibzsgocikth.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4dXltcGdxYXRpYnpzZ29jaWtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDY0MTUyMywiZXhwIjoyMTAwMjE3NTIzfQ.8QBGK_OCoRI1VzslLtbz0K7v0IiGZbKngyyPSW0S_hA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function computeRiskScore(zoneId: string): Promise<number> {
  let score = 0;

  const { data: alerts } = await supabase
    .from('alerts')
    .select('risk_level')
    .eq('zone_id', zoneId)
    .eq('status', 'open');

  if (alerts) {
    alerts.forEach((a) => {
      if (a.risk_level === 'critical') score += 40;
      else if (a.risk_level === 'high') score += 20;
      else if (a.risk_level === 'medium') score += 10;
      else score += 5;
    });
  }

  const { data: permits } = await supabase
    .from('permits')
    .select('id')
    .eq('zone_id', zoneId)
    .eq('status', 'active');

  if (permits) score += permits.length * 5;

  return Math.min(score, 100);
}

export async function runCompoundRiskScan(zoneId: string) {
  const { data: sensors } = await supabase.from('sensors').select('*').eq('zone_id', zoneId);
  if (!sensors || sensors.length === 0) return;

  let breachedSensor = null;
  let recentReading = null;

  for (const s of sensors) {
    const { data: readings } = await supabase
      .from('sensor_readings')
      .select('value, reading_at')
      .eq('sensor_id', s.id)
      .order('reading_at', { ascending: false })
      .limit(1);

    if (readings && readings.length > 0) {
      const val = readings[0].value;
      if (val < s.safe_min || val > s.safe_max) {
        breachedSensor = s;
        recentReading = readings[0];
        break;
      }
    }
  }

  if (!breachedSensor) return;

  const { data: permits } = await supabase
    .from('permits')
    .select('*')
    .eq('zone_id', zoneId)
    .eq('status', 'active');

  if (!permits || permits.length === 0) return;

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const { data: maintenance } = await supabase
    .from('maintenance_records')
    .select('*')
    .eq('zone_id', zoneId)
    .eq('status', 'in_progress')
    .gte('scheduled_at', twoHoursAgo);

  if (!maintenance || maintenance.length === 0) return;

  const prompt = `
You are an expert industrial safety intelligence AI.
A compound risk has been detected in a plant zone.
Sensor Breach: ${breachedSensor.sensor_type} (${breachedSensor.tag_code}) reading is ${recentReading?.value} ${breachedSensor.unit}, which is outside safe bounds (${breachedSensor.safe_min} - ${breachedSensor.safe_max}).
Active Permit: ${permits[0].permit_type} - ${permits[0].raw_text}
Active Maintenance: ${maintenance[0].equipment_tag} (${maintenance[0].maintenance_type})

Explain in 2-3 plain-English sentences WHY this specific combination is dangerous, citing the numbers. Recommend an immediate action.
`;

  const explanation = await groqChat([{ role: 'system', content: prompt }], { model: 'reasoning' });

  await supabase.from('alerts').insert({
    zone_id: zoneId,
    alert_type: 'compound_risk',
    risk_level: 'critical',
    title: `Compound Risk: ${breachedSensor.sensor_type} breach during ${permits[0].permit_type}`,
    description: explanation,
    source_refs: {
      sensor_id: breachedSensor.id,
      permit_id: permits[0].id,
      maintenance_id: maintenance[0].id,
    },
  });
}
