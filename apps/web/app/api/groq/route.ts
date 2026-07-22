import { NextResponse } from 'next/server';
import { groqChat, ChatMessage, groqTranscribe } from '@/lib/groq';

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    
    // Handle FormData for audio transcription
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const audioFile = formData.get('file') as Blob;
      const language = formData.get('language') as string;
      
      if (!audioFile) {
        return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
      }

      const text = await groqTranscribe(audioFile, language);
      return NextResponse.json({ text });
    }

    // Handle JSON for chat
    const body = await req.json();
    const messages = body.messages as ChatMessage[];
    const opts = body.opts;

    if (!messages) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 });
    }

    const result = await groqChat(messages, opts);
    return NextResponse.json({ result });
  } catch (error: any) {
    console.error('Groq API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
