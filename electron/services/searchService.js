// electron/services/searchService.js
const axios = require('axios');
const { summarizeResults } = require('./aiService');

async function searchWeb(query) {
  const SERP_API_KEY = process.env.SERP_API_KEY;
  const SERP_API_URL = 'https://serpapi.com/search.json';

  try {
    const response = await axios.get(SERP_API_URL, {
      params: {
        q: query,
        api_key: SERP_API_KEY,
        engine: 'google',
        num: 10,
        hl: 'en',
      },
    });

    const organicResults = response.data.organic_results || [];
    const formattedResults = organicResults.slice(0, 10).map((r) => ({
      title: r.title || 'No title',
      link: r.link || '',
      snippet:
        r.snippet ||
        r.rich_snippet?.top?.extensions?.join(' ') ||
        'No description available.',
      displayLink: r.displayed_link || '',
    }));

    console.log(`✅ SERP API fetched results for "${query}"`);

    // --- 🔥 Get AI Summary from Gemini Flash 2.0 ---
    const { summary } = await summarizeResults(formattedResults);

    return {
      query,
      results: formattedResults,
      aiSummary: summary,
    };
  } catch (error) {
    console.error('❌ SERP API Error:', error.message);

    // fallback mock results
    const mockResults = [
      {
        title: `Mock Result 1 for "${query}"`,
        link: 'https://example.com/1',
        snippet: 'This is mock data. Configure SERP_API_KEY for live results.',
        displayLink: 'example.com',
      },
      {
        title: `Mock Result 2 for "${query}"`,
        link: 'https://example.com/2',
        snippet: 'Mock snippet.',
        displayLink: 'example.com',
      },
    ];

    const { summary } = await summarizeResults(mockResults);

    return {
      query,
      results: mockResults,
      aiSummary: summary,
    };
  }
}

module.exports = { searchWeb };
