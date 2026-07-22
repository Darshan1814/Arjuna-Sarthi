export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
}

export interface SerperNewsResult {
  title: string;
  link: string;
  snippet: string;
  date: string;
  source: string;
}

export async function serperSearch(query: string): Promise<SerperResult[]> {
  const response = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': process.env.SERPER_API_KEY || '',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ q: query })
  });

  if (!response.ok) {
    console.error("Serper API error:", await response.text());
    return [];
  }

  const data = await response.json();
  return data.organic || [];
}

export async function serperNews(query: string): Promise<SerperNewsResult[]> {
  const response = await fetch('https://google.serper.dev/news', {
    method: 'POST',
    headers: {
      'X-API-KEY': process.env.SERPER_API_KEY || '',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ q: query })
  });

  if (!response.ok) {
    console.error("Serper API error:", await response.text());
    return [];
  }

  const data = await response.json();
  return data.news || [];
}
