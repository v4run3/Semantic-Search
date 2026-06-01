const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/**
 * Cosine Similarity between two vectors (fallback for local dev without Vectorize)
 */
function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export default {
  async fetch(request, env) {
    // 1. Handle CORS Preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const url = new URL(request.url);
    const jsonHeaders = { ...corsHeaders, 'Content-Type': 'application/json' };

    try {
      // 2. Health / Welcome Endpoint
      if (url.pathname === '/' || url.pathname === '/health') {
        return new Response(JSON.stringify({ status: 'ok', service: 'Cloudflare Semantic Search' }), {
          status: 200,
          headers: jsonHeaders,
        });
      }

      // 3. POST /api/upload
      if (url.pathname === '/api/upload' && request.method === 'POST') {
        const body = await request.json();
        const { title, language, code } = body;

        // Validation checks
        if (!title || typeof title !== 'string' || title.trim() === '') {
          return new Response(JSON.stringify({ error: 'Title is required' }), {
            status: 400, headers: jsonHeaders,
          });
        }
        if (!code || typeof code !== 'string' || code.trim() === '') {
          return new Response(JSON.stringify({ error: 'Code content is required' }), {
            status: 400, headers: jsonHeaders,
          });
        }

        const validLanguage = language && ['javascript', 'typescript', 'python', 'other'].includes(language) 
          ? language 
          : 'other';

        // A. Generate embedding using Cloudflare Workers AI
        let embedding;
        try {
          const aiResponse = await env.AI.run('@cf/baai/bge-small-en-v1.5', {
            text: code,
          });
          embedding = Array.isArray(aiResponse.data[0]) 
            ? aiResponse.data[0] 
            : aiResponse.data;
        } catch (aiErr) {
          console.error('Workers AI error:', aiErr);
          return new Response(JSON.stringify({ error: 'Failed to generate embedding via Workers AI' }), {
            status: 500, headers: jsonHeaders,
          });
        }

        if (!embedding || embedding.length === 0) {
          return new Response(JSON.stringify({ error: 'Generated embedding was empty' }), {
            status: 500, headers: jsonHeaders,
          });
        }

        // B. Generate unique identifier
        const snippetId = crypto.randomUUID();

        // C. Store metadata + embedding JSON in D1 SQLite Database
        //    The embedding is always stored in D1 as a JSON string for local fallback search
        try {
          await env.DB.prepare(
            'INSERT INTO snippets (id, title, language, code, embedding) VALUES (?, ?, ?, ?, ?)'
          )
            .bind(snippetId, title.trim(), validLanguage, code, JSON.stringify(embedding))
            .run();
        } catch (dbErr) {
          console.error('D1 Database error:', dbErr);
          return new Response(JSON.stringify({ error: 'Failed to save snippet to database' }), {
            status: 500, headers: jsonHeaders,
          });
        }

        // D. Try to store in Vectorize (best-effort, works in production)
        try {
          await env.VECTORIZE.upsert([{ id: snippetId, values: embedding }]);
          console.log('Vectorize: embedding indexed successfully');
        } catch (vecErr) {
          // Vectorize not available locally — that's fine, D1 has the embedding for fallback search
          console.warn('Vectorize unavailable (expected in local dev), using D1 fallback:', vecErr.message);
        }

        return new Response(
          JSON.stringify({
            id: snippetId,
            title: title.trim(),
            language: validLanguage,
            code: code,
            msg: 'Snippet uploaded and indexed successfully!',
          }),
          { status: 201, headers: jsonHeaders }
        );
      }

      // 4. POST /api/search
      if (url.pathname === '/api/search' && request.method === 'POST') {
        const body = await request.json();
        const { query, k = 5 } = body;

        if (!query || typeof query !== 'string' || query.trim() === '') {
          return new Response(JSON.stringify({ error: 'Query parameter is required' }), {
            status: 400, headers: jsonHeaders,
          });
        }

        const topK = Math.max(1, Math.min(25, parseInt(k) || 5));

        // A. Embed the search query
        let queryVector;
        try {
          const aiResponse = await env.AI.run('@cf/baai/bge-small-en-v1.5', {
            text: query,
          });
          queryVector = Array.isArray(aiResponse.data[0]) 
            ? aiResponse.data[0] 
            : aiResponse.data;
        } catch (aiErr) {
          console.error('Workers AI search error:', aiErr);
          return new Response(JSON.stringify({ error: 'Failed to embed search query' }), {
            status: 500, headers: jsonHeaders,
          });
        }

        // B. Try Vectorize first (production), fall back to D1 in-memory search (local dev)
        let sortedResults;

        try {
          // --- Production path: Vectorize ---
          const vectorMatches = await env.VECTORIZE.query(queryVector, { topK });
          const matches = vectorMatches.matches || [];

          if (matches.length === 0) {
            return new Response(JSON.stringify([]), { status: 200, headers: jsonHeaders });
          }

          const ids = matches.map((m) => m.id);
          const placeholders = ids.map(() => '?').join(', ');
          const { results: dbResults } = await env.DB.prepare(
            `SELECT id, title, language, code, created_at FROM snippets WHERE id IN (${placeholders})`
          ).bind(...ids).all();

          const scoreMap = new Map(matches.map((m) => [m.id, m.score]));
          sortedResults = (dbResults || [])
            .map((row) => ({
              _id: row.id,
              title: row.title,
              language: row.language,
              code: row.code,
              createdAt: row.created_at,
              score: scoreMap.get(row.id) || 0,
            }))
            .sort((a, b) => b.score - a.score);

          console.log(`Vectorize search returned ${sortedResults.length} results`);

        } catch (vecErr) {
          // --- Local fallback: in-memory cosine similarity using embeddings stored in D1 ---
          console.warn('Vectorize unavailable, falling back to D1 in-memory search:', vecErr.message);

          const { results: allSnippets } = await env.DB.prepare(
            'SELECT id, title, language, code, embedding, created_at FROM snippets'
          ).all();

          if (!allSnippets || allSnippets.length === 0) {
            return new Response(JSON.stringify([]), { status: 200, headers: jsonHeaders });
          }

          sortedResults = allSnippets
            .map((row) => {
              const storedEmbedding = JSON.parse(row.embedding);
              const score = cosineSimilarity(queryVector, storedEmbedding);
              return {
                _id: row.id,
                title: row.title,
                language: row.language,
                code: row.code,
                createdAt: row.created_at,
                score,
              };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, topK);

          console.log(`D1 fallback search returned ${sortedResults.length} results`);
        }

        return new Response(JSON.stringify(sortedResults), {
          status: 200, headers: jsonHeaders,
        });
      }

      // 5. Catch-All for undefined routes
      return new Response(JSON.stringify({ error: 'Not Found' }), {
        status: 404, headers: jsonHeaders,
      });

    } catch (globalErr) {
      console.error('Worker global exception:', globalErr);
      return new Response(JSON.stringify({ error: 'Internal Server Error', details: globalErr.message }), {
        status: 500, headers: jsonHeaders,
      });
    }
  },
};
