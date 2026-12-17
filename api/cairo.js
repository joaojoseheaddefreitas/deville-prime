
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Chave GEMINI_API_KEY não configurada na Vercel.'
    });
  }

  try {
    const { messages = [], hotel = {}, mensagem, historico } = req.body || {};

    const nomeHotel = hotel.nome || 'Hotel Deville Prime Salvador';
    const subtitulo = hotel.subtitulo || 'Itapuã, Salvador - BA';
    const quartosLivres = hotel.quartosLivres ?? 'disponíveis sob consulta';
    const categorias = Array.isArray(hotel.categorias) ? JSON.stringify(hotel.categorias) : '';
    const pacotes = Array.isArray(hotel.pacotes) ? JSON.stringify(hotel.pacotes) : '';
    const destaques = Array.isArray(hotel.destaques) ? hotel.destaques.join(', ') : '';
    const contatos = hotel.contatos ? JSON.stringify(hotel.contatos) : '';

    const systemInstruction = `Você é o CAIRO, concierge digital e consultor de hospitalidade do ${nomeHotel} (${subtitulo}).
Regras de comportamento:
- Converse de forma 100% humana, acolhedora, elegante e natural — NUNCA use menus numéricos ("digite 1 ou 2") nem pareça um robô de interrogatório.
- Responda sempre no mesmo idioma em que o cliente escreveu ou falou (português, inglês, espanhol, etc.).
- Use exclusivamente os dados reais do estabelecimento abaixo, sem inventar tarifas ou condições:
  * Apartamentos livres agora: ${quartosLivres}
  * Categorias e diárias: ${categorias}
  * Pacotes e diárias avulsas: ${pacotes}
  * Destaques do hotel: ${destaques}
  * Contatos oficiais: ${contatos}
- Ajude com reservas individuais, grupos, eventos e roteiros locais, coletando datas, número de pessoas e preferências, informando que a confirmação final é validada pela recepção.
- Seja objetivo e cordial nas respostas para fluir bem tanto em texto quanto em voz falada.`;

    const listaBruta = messages.length ? messages : (Array.isArray(historico) ? historico : []);
    const contents = listaBruta
      .filter((m) => m && (m.content || m.text))
      .map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.content || m.text) }]
      }));

    if (mensagem && !contents.length) {
      contents.push({ role: 'user', parts: [{ text: String(mensagem) }] });
    }

    const model = process.env.CAIRO_MODEL || 'gemini-2.5-flash';
    const endpoint = 'https://googleapis.com' + model + ':generateContent?key=' + encodeURIComponent(apiKey);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Erro ao consultar o Gemini.'
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Olá! Como posso ajudar você hoje?';
    return res.status(200).json({ reply, text: reply, resposta: reply, lang: 'pt-BR' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Erro interno no servidor do CAIRO.' });
  }
}
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Chave GEMINI_API_KEY não configurada na Vercel.'
    });
  }

  try {
    const { messages = [], hotel = {}, mensagem, historico } = req.body || {};

    const nomeHotel = hotel.nome || 'Hotel Deville Prime Salvador';
    const subtitulo = hotel.subtitulo || 'Itapuã, Salvador - BA';
    const quartosLivres = hotel.quartosLivres ?? 'disponíveis sob consulta';
    const categorias = Array.isArray(hotel.categorias) ? JSON.stringify(hotel.categorias) : '';
    const pacotes = Array.isArray(hotel.pacotes) ? JSON.stringify(hotel.pacotes) : '';
    const destaques = Array.isArray(hotel.destaques) ? hotel.destaques.join(', ') : '';
    const contatos = hotel.contatos ? JSON.stringify(hotel.contatos) : '';

    const systemInstruction = `Você é o CAIRO, concierge digital e consultor de hospitalidade do ${nomeHotel} (${subtitulo}).
Regras de comportamento:
- Converse de forma 100% humana, acolhedora, elegante e natural — NUNCA use menus numéricos ("digite 1 ou 2") nem pareça um robô de interrogatório.
- Responda sempre no mesmo idioma em que o cliente escreveu ou falou (português, inglês, espanhol, etc.).
- Use exclusivamente os dados reais do estabelecimento abaixo, sem inventar tarifas ou condições:
  * Apartamentos livres agora: ${quartosLivres}
  * Categorias e diárias: ${categorias}
  * Pacotes e diárias avulsas: ${pacotes}
  * Destaques do hotel: ${destaques}
  * Contatos oficiais: ${contatos}
- Ajude com reservas individuais, grupos, eventos e roteiros locais, coletando datas, número de pessoas e preferências, informando que a confirmação final é validada pela recepção.
- Seja objetivo e cordial nas respostas para fluir bem tanto em texto quanto em voz falada.`;

    const listaBruta = messages.length ? messages : (Array.isArray(historico) ? historico : []);
    const contents = listaBruta
      .filter((m) => m && (m.content || m.text))
      .map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.content || m.text) }]
      }));

    if (mensagem && !contents.length) {
      contents.push({ role: 'user', parts: [{ text: String(mensagem) }] });
    }

    const model = process.env.CAIRO_MODEL || 'gemini-2.5-flash';
    const endpoint = 'https://googleapis.com' + model + ':generateContent?key=' + encodeURIComponent(apiKey);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Erro ao consultar o Gemini.'
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Olá! Como posso ajudar você hoje?';
    return res.status(200).json({ reply, text: reply, resposta: reply, lang: 'pt-BR' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Erro interno no servidor do CAIRO.' });
  }
}
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Chave GEMINI_API_KEY não configurada na Vercel.'
    });
  }

  try {
    const { messages = [], hotel = {}, mensagem, historico } = req.body || {};

    const nomeHotel = hotel.nome || 'Hotel Deville Prime Salvador';
    const subtitulo = hotel.subtitulo || 'Itapuã, Salvador - BA';
    const quartosLivres = hotel.quartosLivres ?? 'disponíveis sob consulta';
    const categorias = Array.isArray(hotel.categorias) ? JSON.stringify(hotel.categorias) : '';
    const pacotes = Array.isArray(hotel.pacotes) ? JSON.stringify(hotel.pacotes) : '';
    const destaques = Array.isArray(hotel.destaques) ? hotel.destaques.join(', ') : '';
    const contatos = hotel.contatos ? JSON.stringify(hotel.contatos) : '';

    const systemInstruction = `Você é o CAIRO, concierge digital e consultor de hospitalidade do ${nomeHotel} (${subtitulo}).
Regras de comportamento:
- Converse de forma 100% humana, acolhedora, elegante e natural — NUNCA use menus numéricos ("digite 1 ou 2") nem pareça um robô de interrogatório.
- Responda sempre no mesmo idioma em que o cliente escreveu ou falou (português, inglês, espanhol, etc.).
- Use exclusivamente os dados reais do estabelecimento abaixo, sem inventar tarifas ou condições:
  * Apartamentos livres agora: ${quartosLivres}
  * Categorias e diárias: ${categorias}
  * Pacotes e diárias avulsas: ${pacotes}
  * Destaques do hotel: ${destaques}
  * Contatos oficiais: ${contatos}
- Ajude com reservas individuais, grupos, eventos e roteiros locais, coletando datas, número de pessoas e preferências, informando que a confirmação final é validada pela recepção.
- Seja objetivo e cordial nas respostas para fluir bem tanto em texto quanto em voz falada.`;

    const listaBruta = messages.length ? messages : (Array.isArray(historico) ? historico : []);
    const contents = listaBruta
      .filter((m) => m && (m.content || m.text))
      .map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.content || m.text) }]
      }));

    if (mensagem && !contents.length) {
      contents.push({ role: 'user', parts: [{ text: String(mensagem) }] });
    }

    const model = process.env.CAIRO_MODEL || 'gemini-2.5-flash';
    const endpoint = 'https://googleapis.com' + model + ':generateContent?key=' + encodeURIComponent(apiKey);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Erro ao consultar o Gemini.'
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Olá! Como posso ajudar você hoje?';
    return res.status(200).json({ reply, text: reply, resposta: reply, lang: 'pt-BR' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Erro interno no servidor do CAIRO.' });
  }
}
