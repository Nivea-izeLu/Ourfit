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

## Novos recursos

- `GET /api/brechos?cep=01001-000`: ViaCEP + Nominatim + Overpass API, pesquisa em até 10 km em linha reta, até 40 resultados do provedor. O resultado não é uma lista exaustiva.
- `POST /api/looks/gerar`: Gemini seleciona IDs de 2 a 6 peças entre até 80 enviadas; a montagem PNG é criada no navegador com as fotos cadastradas, sem enviar as fotos ao Gemini. Se uma imagem não autorizar CORS, permanece a prévia das peças, sem exportação PNG.

Não é necessária chave de mapas nem faturamento. A busca usa cache em memória e limita consultas ao Nominatim. O mapa incorporado do OpenStreetMap mostra a região do CEP; os links abrem cada estabelecimento. Configure OSM_USER_AGENT com identificação e contato do projeto para uso público. Os serviços comunitários têm limites e podem ficar indisponíveis; para produção, avalie infraestrutura própria ou provedor adequado.

Os endpoints herdam a limitação de requisições por IP já existente. Para um servidor público, implemente verificação de token Firebase e limites por conta antes de disponibilizar operações pagas. CORS sozinho não autentica usuários.
