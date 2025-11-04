// electron/services/aiService.js
const axios = require('axios');

/**
 * Summarize search results using Gemini 2.0 Flash (v1beta generateContent).
 * Accepts results: [{ title, snippet, link, displayLink }, ...]
 */
async function summarizeResults(results = [], opts = {}) {
  if (!results || !results.length) return { summary: 'No results to summarize.' };

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    console.warn('⚠️ GEMINI_API_KEY not set in .env');
    return { summary: 'Mock summary generated. Configure GEMINI_API_KEY for real AI summaries.' };
  }

  const model = 'gemini-2.0-flash';
  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  // Build compact prompt from top results
  const promptParts = results.slice(0, 10).map((r, i) =>
    `(${i + 1}) ${r.title || '—'}\n${r.snippet || 'No snippet available.'}`
  );
  const promptText = `Summarize these search results in 3-4 concise sentences, highlighting main themes and repeated claims.\n\n${promptParts.join('\n\n')}`;

  // Request body per generateContent REST spec:
  const body = {
    // `contents` array with `parts` is the correct place for text prompts.
    contents: [
      {
        parts: [{ text: promptText }],
      },
    ],
    // Sampling / generation parameters go inside `generation_config`.
    generation_config: {
      temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.35,
      maxOutputTokens: typeof opts.maxOutputTokens === 'number' ? opts.maxOutputTokens : 300,
      // you can add other generation_config fields here if needed
    },
  };

  try {
    console.log('🔍 Calling Gemini generateContent (gemini-2.0-flash) ...');
    const resp = await axios.post(GEMINI_URL, body, {
      headers: {
        'Content-Type': 'application/json',
        // sending API key as query param above; x-goog-api-key header is optional
        'x-goog-api-key': GEMINI_API_KEY,
      },
      timeout: 15000,
    });

    const data = resp.data || {};
    // Common response shapes: try the common paths
    let summary =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.parts?.[0]?.text ||
      data?.candidates?.[0]?.content?.[0]?.text ||
      data?.text ||
      null;

    // If not found, try to assemble from parts array
    if (!summary && data?.candidates?.[0]?.content) {
      try {
        const parts = [];
        const content = data.candidates[0].content;
        if (Array.isArray(content)) {
          content.forEach((c) => {
            if (c.parts && Array.isArray(c.parts)) {
              c.parts.forEach((p) => p.text && parts.push(p.text));
            } else if (c.text) {
              parts.push(c.text);
            }
          });
        } else if (content.parts) {
          content.parts.forEach((p) => p.text && parts.push(p.text));
        }
        if (parts.length) summary = parts.join('\n\n');
      } catch (e) {
        // ignore and fall through to error below
      }
    }

    if (!summary) {
      console.warn('⚠️ Unexpected Gemini response shape:', JSON.stringify(data).slice(0, 300));
      return { summary: 'Mock summary generated. Unexpected Gemini response shape.' };
    }

    console.log('✅ Gemini 2.0 Flash summary generated successfully.');
    return { summary: String(summary).trim() };
  } catch (err) {
    // Log server response body if available (helps debugging)
    console.error('❌ Gemini API Error:', err.response?.data || err.message || err);
    return { summary: 'Mock summary generated. Check GEMINI_API_KEY and API endpoint.' };
  }
}

module.exports = { summarizeResults };
