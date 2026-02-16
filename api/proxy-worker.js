/**
 * Cloudflare Worker — Anthropic API Proxy
 *
 * This worker sits between your frontend and the Anthropic API.
 * It keeps your API key secret (stored as a Cloudflare secret, never sent to the browser).
 *
 * DEPLOYMENT:
 *   1. Install Wrangler CLI:  npm install -g wrangler
 *   2. Login:                 wrangler login
 *   3. Set your API key:      wrangler secret put ANTHROPIC_API_KEY
 *   4. Deploy:                wrangler deploy
 *
 * After deploying, your worker URL will be something like:
 *   https://agentic-ai-proxy.<your-account>.workers.dev
 *
 * Set that URL as VITE_API_URL in your .env file or GitLab CI variable.
 */

const ALLOWED_ORIGINS = [
  "http://localhost:5173",              // Vite dev server
  "http://localhost:4173",              // Vite preview
  // Add your GitLab Pages URL here after deployment:
  // "https://<username>.gitlab.io",
];

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.find(o => origin?.startsWith(o));
  return {
    "Access-Control-Allow-Origin": allowed || ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin);

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // Only allow POST
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();

      // Basic validation — only pass through expected fields
      const payload = {
        model: body.model || "claude-sonnet-4-20250514",
        max_tokens: Math.min(body.max_tokens || 1000, 2000), // cap at 2000
        system: body.system || "",
        messages: body.messages || [],
      };

      const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(payload),
      });

      const data = await anthropicResponse.json();

      return new Response(JSON.stringify(data), {
        status: anthropicResponse.status,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: "Proxy error", details: err.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }
  },
};
