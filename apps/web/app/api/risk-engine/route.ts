import { NextResponse } from 'next/server';
import { runCompoundRiskScan } from '@/lib/riskEngine';

export async function POST(req: Request) {
  try {
    const { zoneId } = await req.json();

    if (!zoneId) {
      return NextResponse.json({ error: 'zoneId is required' }, { status: 400 });
    }

    await runCompoundRiskScan(zoneId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Risk Engine API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
