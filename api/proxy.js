// /api/proxy.js

const normalizeGatewayBase = (value) => {
  if (!value) return null;
  return value.replace(/\/$/, '');
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  const apiKey = process.env.VERCEL_AI_GATEWAY_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'VERCEL_AI_GATEWAY_API_KEY is not set in environment variables.' } });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (error) {
      return res.status(400).json({ error: { message: 'Invalid JSON payload.' } });
    }
  }

  body = body || {};
  const promptValue = body.prompt;
  if (typeof promptValue !== 'string' || promptValue.trim().length === 0) {
    return res.status(400).json({ error: { message: 'Prompt is required.' } });
  }

  const prompt = promptValue.trim();
  const gatewayBase = normalizeGatewayBase(process.env.VERCEL_AI_GATEWAY_URL) || 'https://gateway.vercel.ai';

  let text = '';
  let usage = null;
  let finishReason = null;
  let streamed = false;

  try {
    let streamTextFn;
    try {
      ({ streamText: streamTextFn } = await import('ai'));
    } catch (importError) {
      if (!['ERR_MODULE_NOT_FOUND', 'MODULE_NOT_FOUND'].includes(importError?.code)) {
        console.error('Failed to load ai package:', importError);
      }
    }

    if (streamTextFn) {
      try {
        if (!process.env.AI_GATEWAY_API_KEY) {
          process.env.AI_GATEWAY_API_KEY = apiKey;
        }
        if (!process.env.AI_GATEWAY_URL) {
          process.env.AI_GATEWAY_URL = gatewayBase;
        }
        if (!process.env.OPENAI_API_KEY) {
          process.env.OPENAI_API_KEY = apiKey;
        }
        if (!process.env.OPENAI_BASE_URL) {
          process.env.OPENAI_BASE_URL = `${gatewayBase}/v1`;
        }

        const result = await streamTextFn({
          model: 'openai/gpt-4.1',
          prompt,
        });

        for await (const textPart of result.textStream) {
          text += textPart;
        }

        if (result.usage) {
          try {
            usage = await result.usage;
          } catch (usageError) {
            console.warn('Unable to read usage from streamText result:', usageError);
          }
        }

        if (result.finishReason) {
          try {
            finishReason = await result.finishReason;
          } catch (finishError) {
            console.warn('Unable to read finish reason from streamText result:', finishError);
          }
        }

        streamed = text.length > 0;
      } catch (streamError) {
        console.error('streamText execution failed, falling back to REST request:', streamError);
      }
    }
  } catch (unexpectedStreamError) {
    console.error('Unexpected error while preparing streamText:', unexpectedStreamError);
  }

  if (!text) {
    try {
      const response = await fetch(`${gatewayBase}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4.1',
          messages: [
            { role: 'user', content: prompt },
          ],
        }),
      });

      const payloadText = await response.text();
      let data = {};

      if (payloadText) {
        try {
          data = JSON.parse(payloadText);
        } catch (parseError) {
          throw new Error('API Error: Received an invalid response from the gateway.');
        }
      }

      if (!response.ok) {
        const errorPayload = data?.error || {};
        const errorCode = errorPayload.code || errorPayload.type;
        let errorMsg = errorPayload.message || payloadText || 'Unknown error from the gateway.';

        if (errorCode === 'DEPLOYMENT_NOT_FOUND' || (typeof errorMsg === 'string' && errorMsg.includes('DEPLOYMENT_NOT_FOUND'))) {
          errorMsg = 'Deployment alias "openai/gpt-4.1" was not found in your Vercel AI Gateway.';
        }

        return res.status(response.status).json({ error: { message: errorMsg } });
      }

      text = data?.choices?.[0]?.message?.content || '';
      usage = data?.usage || null;
      finishReason = data?.choices?.[0]?.finish_reason || null;
    } catch (fallbackError) {
      console.error('Gateway fallback request failed:', fallbackError);
      return res.status(500).json({ error: { message: fallbackError.message } });
    }
  }

  if (finishReason !== null && finishReason !== undefined) {
    finishReason = String(finishReason);
  }

  return res.status(200).json({
    text,
    usage,
    finishReason,
    streamed,
  });
}
