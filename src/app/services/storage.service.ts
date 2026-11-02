import { Injectable } from '@angular/core';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StorageService {
  async enviarImagem(file: File, pasta: 'avatars' | 'items'): Promise<string> {
    const app = getApps().length ? getApp() : initializeApp(environment.firebaseConfig);
    const user = getAuth(app).currentUser;
    if (!user) throw new Error('Faça login para enviar fotos.');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Use uma imagem JPEG, PNG ou WebP.');
    }
    if (file.size > 5 * 1024 * 1024) throw new Error('A imagem deve ter até 5 MB.');

    const token = await user.getIdToken();
    const response = await fetch(`${environment.apiUrl}/cloudinary/upload?pasta=${pasta}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': file.type
      },
      body: file,
      signal: AbortSignal.timeout(60000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || typeof data.url !== 'string') {
      throw new Error(data.error || `Falha ao enviar foto (HTTP ${response.status}).`);
    }
    return data.url;
  }
}
