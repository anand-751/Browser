// src/apiClient.js
// Use this from your React code (App.jsx). It uses electron bridge if available,
// otherwise falls back to HTTP endpoints (/api/search, /api/summary).

const isElectron =
  typeof window !== 'undefined' &&
  typeof window.electronAPI !== 'undefined' &&
  typeof window.electronAPI.search === 'function';

export async function searchClient(query) {
  if (isElectron) {
    // Electron path -> returns same shape as searchService ( { query, results: [...] } )
    return window.electronAPI.search(query);
  }

  // Browser path -> POST to /api/search
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Search API error: ${text}`);
  }
  return res.json();
}

export async function generateSummaryClient(results) {
  if (isElectron) {
    return window.electronAPI.generateSummary(results);
  }

  const res = await fetch('/api/summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ results }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Summary API error: ${text}`);
  }
  return res.json();
}
