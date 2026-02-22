const Anthropic = require('@anthropic-ai/sdk');

module.exports = async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Kein Prompt erhalten' });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({ 
        error: 'API Key fehlt! Bitte in Vercel Environment Variables eintragen' 
      });
    }

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1500,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const text = message.content[0].text;
    
    res.status(200).json({ text });
    
  } catch (error) {
    console.error('Error:', error);
    
    let errorMessage = 'Fehler bei der Generierung';
    
    if (error.status === 401) {
      errorMessage = 'API Key ungültig!';
    } else if (error.status === 402) {
      errorMessage = 'Guthaben aufgebraucht!';
    } else if (error.status === 429) {
      errorMessage = 'Zu viele Anfragen. Bitte warte 1 Minute.';
    }
    
    res.status(500).json({ error: errorMessage });
  }
};
