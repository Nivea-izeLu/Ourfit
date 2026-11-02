# Ourfit API

Backend HTTP para proteger as chaves do Pexels e da OpenAI. O banco de dados não é criado nem configurado por este serviço.

## Rodar localmente
1. Instale Node.js 20+.
2. `cd backend && npm install`
3. Copie `.env.example` para `.env` e preencha as chaves NOVAS.
4. `npm run dev`

A API ficará em `http://localhost:3000`.
- `GET /api/health`
- `GET /api/pexels/search?query=streetwear&page=1`
- `POST /api/chat` com `{ "messages": [{ "role": "user", "content": "..." }] }`

Configure `CLIENT_ORIGIN` com a origem do Ionic. Em produção, use HTTPS e configure `apiUrl` em `src/environments/environment.prod.ts` para a URL pública do backend. Nunca envie `.env` ao Git ou ao frontend.
