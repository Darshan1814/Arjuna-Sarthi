import { NextResponse } from 'next/server';
import { groqChat } from '@/lib/groq';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hxumpgqatibzsgocikth.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4dXltcGdxYXRpYnpzZ29jaWtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NDY0MTUyMywiZXhwIjoyMTAwMjE3NTIzfQ.8QBGK_OCoRI1VzslLtbz0K7v0IiGZbKngyyPSW0S_hA';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(req: Request) {
  try {
    const { transcript, context } = await req.json();

    const systemPrompt = `You are Friday, the living safety intelligence of this industrial plant. You are calm, precise, and act like an experienced safety officer speaking over radio. Keep spoken replies under 3 sentences unless asked for detail. You can read live plant risk data provided to you in context — never invent sensor numbers.
Current Context: ${JSON.stringify(context)}

Respond in JSON format with two keys:
1. "intent": one of ["answer", "navigate", "file_near_miss", "query_risk", "web_search", "set_language"]
2. "reply": Your spoken response to the user.
3. "target": (Optional) The navigation target if intent is navigate.
4. "description": (Optional) The near miss description if intent is file_near_miss.
5. "query": (Optional) The search query if intent is web_search.
`;

    const responseText = await groqChat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: transcript }
    ], { model: 'fast', json: true });

    let parsed = { intent: 'answer', reply: 'I encountered an error processing that.' };
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      console.error("Failed to parse Friday JSON", responseText);
    }

    await supabase.from('friday_conversations').insert({
      user_id: context?.userId || null,
      transcript: [{ user: transcript, friday: parsed.reply }],
      language: context?.language || 'en'
    });

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error('Friday API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
