// /api/config.js

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  const apiKey = process.env.VERCEL_AI_GATEWAY_API_KEY;
  const hasApiKey = Boolean(apiKey && apiKey.trim().length > 0);

  return res.status(200).json({ hasApiKey });
}
