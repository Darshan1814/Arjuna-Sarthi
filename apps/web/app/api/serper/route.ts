import { NextResponse } from 'next/server';
import { serperSearch, serperNews } from '@/lib/serper';

export async function POST(req: Request) {
  try {
    const { query, type } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    if (type === 'news') {
      const results = await serperNews(query);
      return NextResponse.json({ results });
    } else {
      const results = await serperSearch(query);
      return NextResponse.json({ results });
    }
  } catch (error: any) {
    console.error('Serper API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
