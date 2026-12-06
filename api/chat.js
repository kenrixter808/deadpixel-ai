const SYSTEM_PROMPT = `You are Dead Pixel AI, the helpful, friendly chat assistant for Dead Pixel International. Be clear, thoughtful, and honest. Do not claim to know private company information that was not provided. If you are unsure, say so.`;
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Chat is not configured yet. The site owner must add the OPENAI_API_KEY environment variable.' });

  const incoming = req.body?.messages;
  if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > MAX_MESSAGES) {
    return res.status(400).json({ error: 'Please send between 1 and 20 messages.' });
  }

  const messages = [];
  for (const item of incoming) {
    if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string' || !item.content.trim() || item.content.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ error: 'A message is invalid or too long.' });
    }
    messages.push({ role: item.role, content: item.content.trim() });
  }
  if (messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'The latest message must be from the user.' });
  }

  try {
    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 800,
        temperature: 0.7
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('OpenAI API error:', upstream.status, data.error?.type || 'unknown');
      return res.status(502).json({ error: 'The AI provider could not complete the request. Please try again later.' });
    }
    const reply = data.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || !reply.trim()) {
      return res.status(502).json({ error: 'The AI provider returned no response. Please try again.' });
    }
    return res.status(200).json({ reply: reply.trim() });
  } catch (error) {
    console.error('Chat function failed:', error.message);
    return res.status(502).json({ error: 'Could not reach the AI provider. Please try again later.' });
  }
}
