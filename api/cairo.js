export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Chave GEMINI_API_KEY não configurada.' });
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

    const systemInstruction = `Você é o CAIRO, concierge digital do ${nomeHotel} (${subtitulo}). Converse de forma 100% humana, acolhedora e natural no idioma do cliente, sem menus numéricos. Dados reais: quartos livres: ${quartosLivres}; categorias: ${categorias}; pacotes: ${pacotes}; destaques: ${destaques}; contatos: ${contatos}. Colete datas e preferências e informe que a confirmação final é validada pela recepção.`;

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
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const endpoint = `https://${host}/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || 'Erro no Gemini.' });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Olá! Como posso ajudar você hoje?';
    return res.status(200).json({ reply, text: reply, resposta: reply, lang: 'pt-BR' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Erro interno.' });
  }
}
