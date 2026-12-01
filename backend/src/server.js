import { instalarBrechos } from './brechos.js';
import { pedidoVisual, instrucaoVisual, extrairFotos, fotosParaLook } from './look-photos.js';
import { cloudinaryRouter } from './cloudinary.js';

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();
const port = Number(process.env.PORT || 3000);

const origins = (
  process.env.CLIENT_ORIGIN ||
  'http://localhost:4200,http://localhost:8100,http://localhost,https://localhost,capacitor://localhost,ionic://localhost'
).split(',').map(origin => origin.trim()).filter(Boolean);

app.use(helmet());
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/', rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Muitas solicitações. Aguarde um minuto.' }
}));


app.use('/api/cloudinary', cloudinaryRouter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ourfit-api'
  });
});

const pexelsLimiter = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Muitas pesquisas. Aguarde um minuto.' } });
app.get('/api/pexels/search', pexelsLimiter, async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    const page = Math.max(
      1,
      Math.min(100, Math.floor(Number(req.query.page) || 1))
    );

    if (query.length < 2 || query.length > 100) {
      return res.status(400).json({
        error: 'Informe uma busca entre 2 e 100 caracteres.'
      });
    }

    const apiKey = process.env.PEXELS_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: 'PEXELS_API_KEY não configurada no backend.'
      });
    }

    const params = new URLSearchParams({
      query,
      page: String(page),
                                       per_page: '30',
                                       locale: 'en-US'
    });

    const response = await fetch(
      `https://api.pexels.com/v1/search?${params}`,
      {
        headers: {
          Authorization: apiKey
        },


        signal: AbortSignal.timeout(15000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Pexels HTTP:', response.status);

      return res.status(response.status).json({
        error: 'Falha ao consultar Pexels.'
      });
    }

    return res.json(data);

  } catch (error) {
    console.error('Erro Pexels:', error.message);

    return res.status(error.name === 'TimeoutError' ? 504 : 502).json({
      error: 'Não foi possível pesquisar imagens.'
    });
  }
});

const GEMINI_SYSTEM_PROMPT = `
Você é o assistente de moda do Ourfit.

Responda sempre em português brasileiro.

Seu objetivo é ajudar o usuário com:
- Combinações de roupas.
- Estilos e tendências.
- Organização do guarda-roupa.
- Sugestões de looks para ocasiões.
- Cores e acessórios.
- Dicas de moda acessíveis e práticas.

Seja amigável, natural e objetivo.

Pode sugerir roupas que o usuário ainda não possui. Não afirme que elas já estão no guarda-roupa sem confirmação.
`;

const esperar = ms =>
new Promise(resolve => setTimeout(resolve, ms));

function obterModelos() {
  return [
    process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    process.env.GEMINI_FALLBACK_MODEL,
    "gemini-2.5-flash"
  ].filter((model, index, array) =>
  Boolean(model) && array.indexOf(model) === index
  );
}

async function chamarGemini(model, contents, apiKey, structured = false) {
  const url =
  `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{
          text: GEMINI_SYSTEM_PROMPT
        }]
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: structured ? 4096 : 2048,
        ...(structured ? {responseMimeType: "application/json"} : {})
      }
    }),
    signal: AbortSignal.timeout(30000)
  });

  const data = await response.json().catch(() => { const e = new Error('Resposta não JSON do Gemini'); e.status = response.ok ? 502 : response.status; throw e; });

  if (!response.ok) {
    const error = new Error(
      data.error?.message || `Gemini HTTP ${response.status}`
    );

    error.status = response.status;
    error.providerStatus = data.error?.status;

    throw error;
  }

  const reply = (data.candidates?.[0]?.content?.parts || [])
  .filter(part => !part.thought)
  .map(part => part.text || '')
  .join('')
  .trim();

  if (!reply) {
    const error = new Error('O Gemini retornou uma resposta vazia.');
    error.status = 502;
    throw error;
  }

  return reply;
}

const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, limit: 15, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Limite de 15 mensagens por hora atingido. Tente novamente mais tarde.' }
});
app.post('/api/chat', chatLimiter, async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.startsWith('coloque_')) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY não configurada no backend.'
    });
  }

  const messages = req.body?.messages;

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > 30
  ) {
    return res.status(400).json({
      error: 'Envie uma conversa válida de até 30 mensagens.'
    });
  }

  const contents = messages
  .filter(message =>
  message &&
  typeof message === 'object' &&
  typeof message.content === 'string'
  )
  .map(message => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{
      text: message.content.slice(0, 4000)
    }]
  }))
  .filter(message => message.parts[0].text.trim());

  if (!contents.length) {
    return res.status(400).json({
      error: 'A mensagem está vazia.'
    });
  }

  const models = obterModelos();
  const ultimo = [...contents].reverse().find(m=>m.role==='user')?.parts[0].text || '';
  const visual = req.body?.visual === true || pedidoVisual(ultimo);
  const contexto = contents.filter(m=>m.role==='user').map(m=>m.parts[0].text).join('\n');
  // Mesmo modelo e mesmo endpoint que o chat comum. Sem JSON e sem segunda geração.
  if (visual) {
    const visualContents = contents.map(m=>({...m,parts:m.parts.map(p=>({...p}))}));
    const last=visualContents.findLast(m=>m.role==='user');
    if(last) last.parts[0].text += '\n\n'+instrucaoVisual;
    let reply='';
    try { reply=await chamarGemini(models[0],visualContents,apiKey); }
    catch(error) { console.warn('[Gemini visual]',error.status||error.name,error.message); }
    const look=extrairFotos(reply,contexto);
    return res.json(await fotosParaLook(look,process.env.PEXELS_API_KEY));
  }

  for (const model of models) {
    for (let tentativa = 1; tentativa <= 1; tentativa++) {
      try {
        console.log(
          `[Gemini] Modelo: ${model} | Tentativa: ${tentativa}`
        );

        const reply = await chamarGemini(
          model,
          contents,
          apiKey
        );

        console.log(`[Gemini] Resposta gerada com ${model}`);

        return res.json({
          reply
        });

      } catch (error) {
        console.error('[Gemini] Falha:', {
          model,
          tentativa,
          status: error.status,
          providerStatus: error.providerStatus,
          message: error.message
        });

        const erroTemporario =
        [429, 500, 502, 503, 504].includes(error.status) ||
        error.name === 'TimeoutError';

        if (error.status === 401 || error.status === 403) {
          return res.status(502).json({
            error: 'Acesso ao Gemini recusado. Verifique a configuração da API.'
          });
        }

        if (error.status === 404) {
          break;
        }

        if (!erroTemporario) {
          return res.status(502).json({
            error: 'Não foi possível gerar a resposta.'
          });
        }

        if (tentativa < 2) {
          await esperar(1200 * tentativa);
        }
      }
    }
  }

  return res.status(503).json({
    error: 'O assistente está temporariamente indisponível. Tente novamente em instantes.'
  });
});


instalarBrechos(app);

app.listen(port, () => {
  console.log(`Ourfit API disponível em http://localhost:${port}`);
  console.log(`Modelos Gemini configurados: ${obterModelos().join(', ')}`);
});
