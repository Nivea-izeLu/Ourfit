import { Router, raw } from 'express';
import { createHash } from 'node:crypto';

export const cloudinaryRouter = Router();

cloudinaryRouter.post('/upload', raw({
  type: ['image/jpeg', 'image/png', 'image/webp'],
  limit: '5mb'
}), async (req, res) => {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret, FIREBASE_WEB_API_KEY: firebaseKey } = process.env;
  if (!cloud || !key || !secret || !firebaseKey) {
    return res.status(503).json({ error: 'Configure o Cloudinary e FIREBASE_WEB_API_KEY no backend/.env.' });
  }

  const pasta = req.query.pasta;
  if (pasta !== 'avatars' && pasta !== 'items') {
    return res.status(400).json({ error: 'Pasta inválida.' });
  }
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ error: 'Envie uma imagem JPEG, PNG ou WebP (até 5 MB).' });
  }
  const token = /^Bearer (\S+)$/.exec(req.get('authorization') || '')?.[1];
  if (!token) return res.status(401).json({ error: 'Faça login para enviar fotos.' });

  try {
    // O Firebase valida o ID token e devolve a identidade real da conta.
    const authResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseKey)}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token }), signal: AbortSignal.timeout(12000) }
    );
    const authData = await authResponse.json();
    const uid = authData.users?.[0]?.localId;
    if (!authResponse.ok || !uid) {
      return res.status(401).json({ error: 'Sessão inválida ou expirada. Entre novamente.' });
    }

    const folder = `ourfit/users/${uid}/${pasta}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const public_id = `${timestamp}_${Math.random().toString(36).slice(2, 14)}`;
    // Assinatura SHA-1 da API Cloudinary (parâmetros ordenados por nome).
    const signatureBase = `folder=${folder}&public_id=${public_id}&timestamp=${timestamp}`;
    const signature = createHash('sha1').update(signatureBase + secret).digest('hex');
    const form = new FormData();
    form.append('file', new Blob([req.body], { type: req.get('content-type') }), 'imagem');
    form.append('api_key', key);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('public_id', public_id);
    form.append('signature', signature);

    const upload = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, {
      method: 'POST', body: form, signal: AbortSignal.timeout(30000)
    });
    const result = await upload.json();
    if (!upload.ok || typeof result.secure_url !== 'string') {
      console.error('Cloudinary:', upload.status, result.error?.message || 'Falha desconhecida');
      return res.status(502).json({ error: 'O Cloudinary não conseguiu armazenar a imagem.' });
    }
    return res.json({ url: result.secure_url });
  } catch (error) {
    console.error('Upload de foto:', error.message);
    return res.status(error.name === 'TimeoutError' ? 504 : 502).json({
      error: 'Não foi possível enviar a foto. Verifique a conexão com o serviço.'
    });
  }
});
