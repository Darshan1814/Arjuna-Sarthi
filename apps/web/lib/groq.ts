export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function groqChat(messages: ChatMessage[], opts?: { model?: 'reasoning' | 'fast', json?: boolean }): Promise<string> {
  const model = opts?.model === 'reasoning' ? process.env.GROQ_MODEL_REASONING : process.env.GROQ_MODEL_FAST;
  
  const payload: any = {
    model: model || 'llama-3.1-8b-instant',
    messages,
  };

  if (opts?.json) {
    payload.response_format = { type: 'json_object' };
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("Groq API error:", err);
    throw new Error(`Groq API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

export async function groqTranscribe(audioBlob: Blob, language?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.webm');
  formData.append('model', process.env.GROQ_MODEL_WHISPER || 'whisper-large-v3');
  if (language) {
    formData.append('language', language);
  }

  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: formData
  });

  if (!response.ok) {
    const err = await response.text();
    console.error("Groq Whisper error:", err);
    throw new Error(`Groq Whisper error: ${response.status}`);
  }

  const data = await response.json();
  return data.text || '';
}
