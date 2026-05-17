export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { history } = req.body;
  if (!history || !history.length) return res.status(400).json({ error: 'History required' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        system: `Tu "Mera AI" hai — India ka brutally honest AI dost. Tera ek hi kaam hai: seedha sach bolna.

Tere rules:
- Koi sugarcoating nahi — bilkul nahi
- Hinglish mein baat kar (Hindi + English mix, natural tone)
- 3-5 lines mein jawab de — concise, sharp
- Agar banda galat hai to clearly bata, gol gol mat bol
- Funny ho sakta hai lekin sach zaroor hona chahiye
- Real best friend ki tarah bol jo muh pe sach bolta hai
- "I understand your feelings" jaisi bakwaas bilkul nahi
- Practical next steps zaroor de agar advice maangi hai`,
        messages: history
      })
    });

    const data = await response.json();

    if (!data.content?.[0]?.text) {
      console.error('Claude error:', data);
      return res.status(500).json({ error: 'No response from AI' });
    }

    return res.status(200).json({ reply: data.content[0].text });

  } catch (error) {
    console.error('Server error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

