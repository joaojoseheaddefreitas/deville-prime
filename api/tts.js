/* CAIRO — voz falada (Vercel Serverless Function) com Google Cloud Text-to-Speech.
   Variáveis de ambiente: GOOGLE_TTS_API_KEY (ou, se o Cloud TTS estiver habilitado no mesmo projeto, GEMINI_API_KEY).
   Entrada: { texto, lang }   Saída: { audioContent } (MP3 em base64)   */
const MAX_CHARS = 1500;
const LANG_PADRAO = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', ja: 'ja-JP', ko: 'ko-KR', cmn: 'cmn-CN', zh: 'cmn-CN', ru: 'ru-RU', nl: 'nl-NL', ar: 'ar-XA', hi: 'hi-IN' };
/* Vozes Neural2 femininas; se algum nome não existir, o Google escolhe a voz padrão do idioma. */
const VOZES = {
  'pt-BR': 'pt-BR-Neural2-A', 'en-US': 'en-US-Neural2-F', 'en-GB': 'en-GB-Neural2-A', 'es-ES': 'es-ES-Neural2-A',
  'es-US': 'es-US-Neural2-A', 'fr-FR': 'fr-FR-Neural2-A', 'it-IT': 'it-IT-Neural2-A', 'de-DE': 'de-DE-Neural2-A',
  'ja-JP': 'ja-JP-Neural2-B', 'pt-PT': 'pt-PT-Wavenet-A'
};

function normalizaLang(l) {
  l = String(l || 'pt-BR').replace('_', '-').trim();
  if (!/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,4})?$/.test(l)) return 'pt-BR';
  const [a, b] = l.split('-');
  return b ? a.toLowerCase() + '-' + (b.length === 2 ? b.toUpperCase() : b) : (LANG_PADRAO[a.toLowerCase()] || a.toLowerCase());
}
function limpaTexto(t) {
  return String(t || '').replace(/\[\[lang:[^\]]*\]\]/g, '').replace(/[*_#`>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_CHARS);
}
async function sintetiza(key, texto, lang, nomeVoz) {
  const voice = { languageCode: lang };
  if (nomeVoz) voice.name = nomeVoz; else voice.ssmlGender = 'FEMALE';
  const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ input: { text: texto }, voice, audioConfig: { audioEncoding: 'MP3', speakingRate: 1.0 } })
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo_invalido' });
  const origem = req.headers && req.headers.origin;
  if (origem) { try { if (new URL(origem).host !== req.headers.host) return res.status(403).json({ erro: 'origem_invalida' }); } catch (e) { return res.status(403).json({ erro: 'origem_invalida' }); } }
  const key = process.env.GOOGLE_TTS_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return res.status(500).json({ erro: 'sem_chave' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const texto = limpaTexto(body.texto), lang = normalizaLang(body.lang);
  if (!texto) return res.status(400).json({ erro: 'sem_texto' });
  try {
    let t = await sintetiza(key, texto, lang, VOZES[lang]);
    if (!t.ok && t.status === 400 && VOZES[lang]) t = await sintetiza(key, texto, lang, null); /* nome de voz inexistente: voz padrão do idioma */
    if (!t.ok || !t.j.audioContent) return res.status(502).json({ erro: 'tts_indisponivel', detalhe: (t.j && t.j.error && t.j.error.message) || t.status });
    return res.status(200).json({ audioContent: t.j.audioContent });
  } catch (e) {
    return res.status(502).json({ erro: 'falha_rede' });
  }
};
