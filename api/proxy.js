// /api/proxy.js

export default async function handler(req, res) {
  // We only want to handle POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  // Ensure the API key is set in environment variables
  const apiKey = process.env.VERCEL_AI_GATEWAY_API_KEY;
  if (!apiKey) {
      return res.status(500).json({ error: { message: 'VERCEL_AI_GATEWAY_API_KEY is not set in environment variables.' } });
  }

  try {
    // Get the target endpoint and payload from the client request
    const { endpoint, payload } = req.body;

    if (!endpoint || !payload) {
        return res.status(400).json({ error: { message: 'Missing endpoint or payload in request body.' } });
    }
    
    // Forward the request to the Vercel AI Gateway
    const vercelAIResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const contentType = vercelAIResponse.headers.get('content-type') || '';
    const responseText = await vercelAIResponse.text();
    let data;

    if (contentType.includes('application/json')) {
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          data = { error: { message: responseText } };
        }
      } else {
        data = {};
      }
    } else {
      const message = responseText || 'Received non-JSON response from AI Gateway.';
      data = { error: { message } };
    }

    // Forward the status and response from the AI Gateway
    return res.status(vercelAIResponse.status).json(data);

  } catch (error) {
    return res.status(500).json({ error: { message: error.message } });
  }
}
