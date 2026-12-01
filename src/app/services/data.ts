import { ApplicationRef, Injectable, NgZone } from '@angular/core';
import { getAuth } from 'firebase/auth';

import {
  getFirestore,
  getDocs,
  writeBatch,
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc
} from 'firebase/firestore';

import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { initializeApp, getApp, getApps } from 'firebase/app';

const app = getApps().length ? getApp() : initializeApp(environment.firebaseConfig);
const firestore = getFirestore(app);

export interface Item {
  id?: string;
  name: string;
  description: string;
  createdAt?: number;
  imageUrl?: string;
  category?: string;
  source?: 'pexels' | 'upload' | 'manual';
}

export interface CalendarEvent { id?:string; title:string; date:string; time:string; description?:string; roupas?:{id:string;name:string;imageUrl:string}[]; }

export interface Pasta {
  id?: string;
  nome: string;
  desc?: string;
  imageUrl?: string;
  itemIds: string[];
  createdAt?: number;
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private itemCache = new Map<string, Item>();
  constructor(private zone: NgZone, private appRef: ApplicationRef) {}

  private emit<T>(subscriber: import('rxjs').Subscriber<T>, value: T) {
    this.zone.run(() => { if (!subscriber.closed) { subscriber.next(value); queueMicrotask(() => this.appRef.tick()); } });
  }

  private fail<T>(subscriber: import('rxjs').Subscriber<T>, error: unknown) {
    this.zone.run(() => { if (!subscriber.closed) { subscriber.error(error); queueMicrotask(() => this.appRef.tick()); } });
  }
  private itemsRef() {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Usuário não autenticado.');
    return collection(firestore, 'users', uid, 'items');
  }
  private itemRef(id: string) {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Usuário não autenticado.');
    return doc(firestore, 'users', uid, 'items', id);
  }


  private foldersRef() {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Usuário não autenticado.');
    return collection(firestore, 'users', uid, 'folders');
  }
  getFolders(): Observable<Pasta[]> {
    return new Observable<Pasta[]>(subscriber => {
      const uid = getAuth(app).currentUser?.uid;
      if (!uid) { this.emit(subscriber, []); return; }
      return onSnapshot(this.foldersRef(),
        snapshot => this.emit(subscriber, snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Pasta))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))),
        error => this.fail(subscriber, error));
    });
  }
  async addFolder(nome: string): Promise<string> {
    const clean = nome.trim();
    if (!clean) throw new Error('Informe um nome para a pasta.');
    const ref = await addDoc(this.foldersRef(), {nome: clean, desc: 'Coleção de inspirações e peças', imageUrl:'', itemIds:[], createdAt: Date.now()});
    return ref.id;
  }
  async salvarNaPasta(folderId: string, item: Item): Promise<void> {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Entre na conta para salvar.');
    const folderRef = doc(firestore, 'users', uid, 'folders', folderId);
    const folder = await getDoc(folderRef);
    if (!folder.exists()) throw new Error('Pasta não encontrada.');
    const id = item.id || (await this.addItem(item)).id;
    const ids: string[] = Array.isArray(folder.data()['itemIds']) ? folder.data()['itemIds'] : [];
    await updateDoc(folderRef, { itemIds: [...new Set([...ids, id])], imageUrl: item.imageUrl || folder.data()['imageUrl'] || '' });
  }
  async removerDaPasta(folderId: string, itemId: string) {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Entre na conta para editar sua pasta.');
    const ref = doc(firestore, 'users', uid, 'folders', folderId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    await updateDoc(ref, {itemIds: (snap.data()['itemIds'] || []).filter((id: string) => id !== itemId)});
  }
  async excluirPasta(folderId: string) {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Entre na conta para excluir sua pasta.');
    await deleteDoc(doc(firestore, 'users', uid, 'folders', folderId));
  }

  getEvents(): Observable<CalendarEvent[]> {
    return new Observable<CalendarEvent[]>(subscriber=>{
      const uid=getAuth(app).currentUser?.uid;
      if(!uid){this.emit(subscriber, []);return;}
      return onSnapshot(collection(firestore,'users',uid,'events'), snap=>this.emit(subscriber, snap.docs.map(d=>({id:d.id,...d.data()} as CalendarEvent))),err=>this.fail(subscriber,err));
    });
  }
  async addEvent(event:Omit<CalendarEvent,'id'>){
    const uid=getAuth(app).currentUser?.uid;if(!uid)throw new Error('Entre na sua conta.');
    return addDoc(collection(firestore,'users',uid,'events'),event);
  }
  async deleteEvent(id:string){
    const uid=getAuth(app).currentUser?.uid;if(!uid)throw new Error('Entre na sua conta.');
    return deleteDoc(doc(firestore,'users',uid,'events',id));
  }
  getFavorites(): Observable<string[]> {
    return new Observable<string[]>(subscriber => {
      const uid = getAuth(app).currentUser?.uid;
      if (!uid) {this.emit(subscriber, []); return;}
      return onSnapshot(collection(firestore,'users',uid,'favorites'), snapshot => {
        this.emit(subscriber, snapshot.docs.map(d => String(d.data()['url'] || '')).filter(Boolean));
      }, error => this.fail(subscriber, error));
    });
  }
  // Favoritos novos são salvos simultaneamente na coleção privada e na galeria pública.
  // Se as regras de publicação não estiverem ativas, nenhuma escrita é aplicada.
  async setFavorite(url: string, enabled: boolean) {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Faça login para favoritar.');
    if (!url.startsWith('https://')) throw new Error('Imagem inválida.');
    const id = await this.hashUrl(url);
    if (getAuth(app).currentUser?.uid !== uid) throw new Error('Conta alterada durante a operação.');
    const batch = writeBatch(firestore);
    const privada = doc(firestore, 'users', uid, 'favorites', id);
    const publica = doc(firestore, 'publicProfiles', uid, 'favorites', id);
    if (enabled) {
      const registro = { url, createdAt: Date.now() };
      batch.set(privada, registro);
      batch.set(publica, registro);
    } else {
      batch.delete(privada);
      batch.delete(publica);
    }
    await batch.commit();
  }

  getPublicFavorites(uid: string): Observable<string[]> {
    return new Observable<string[]>(subscriber => {
      if (!getAuth(app).currentUser) { this.emit(subscriber, []); return; }
      if (!uid || uid.includes('/')) { this.emit(subscriber, []); return; }
      return onSnapshot(collection(firestore, 'publicProfiles', uid, 'favorites'),
        snap => this.emit(subscriber, snap.docs
          .map(d => ({ url: String(d.data()['url'] || ''), createdAt: Number(d.data()['createdAt'] || 0) }))
          .filter(f => f.url.startsWith('https://'))
          .sort((a,b) => b.createdAt - a.createdAt)
          .map(f => f.url)),
        err => this.fail(subscriber, err));
    });
  }

  // A migração dos antigos favoritos privados é opcional: o usuário escolhe publicá-los.
  async publicarFavoritosAntigos(): Promise<number> {
    const uid = getAuth(app).currentUser?.uid;
    if (!uid) throw new Error('Entre na sua conta.');
    const privados = await getDocs(collection(firestore, 'users', uid, 'favorites'));
    if (getAuth(app).currentUser?.uid !== uid) throw new Error('Conta alterada.');
    let total = 0;
    const docs = privados.docs.filter(d => String(d.data()['url'] || '').startsWith('https://'));
    for (let i = 0; i < docs.length; i += 300) {
      const batch = writeBatch(firestore);
      for (const d of docs.slice(i, i + 300)) {
        batch.set(doc(firestore, 'publicProfiles', uid, 'favorites', d.id), {
          url: String(d.data()['url']),
          createdAt: Number(d.data()['createdAt'] || Date.now())
        });
        total++;
      }
      await batch.commit();
    }
    return total;
  }

  private async hashUrl(url: string) {
    const bytes = new TextEncoder().encode(url);
    const hash = await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  getItems(): Observable<Item[]> {
    return new Observable<Item[]>(subscriber => {
      if (!getAuth(app).currentUser?.uid) { this.emit(subscriber, []); return; }
      const itemsCollectionRef = this.itemsRef();
      const ownerUid = getAuth(app).currentUser!.uid;

      const unsubscribe = onSnapshot(
        itemsCollectionRef,
        snapshot => {
          const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Item[];

          const uid = ownerUid;
          if (getAuth(app).currentUser?.uid !== ownerUid) return;
          if (uid) {
            for (const key of this.itemCache.keys()) if (key.startsWith(`${uid}/`)) this.itemCache.delete(key);
            for (const item of items) if (item.id) this.itemCache.set(`${uid}/${item.id}`, item);
          }
          this.emit(subscriber, items.sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0)));
        },
        error => this.fail(subscriber, error)
      );

      return unsubscribe;
    });
  }

  getItem(id: string): Observable<Item | undefined> {
    return new Observable<Item | undefined>(subscriber => {
      const itemDocRef = this.itemRef(id);
      const uid = getAuth(app).currentUser?.uid;
      const cached = uid ? this.itemCache.get(`${uid}/${id}`) : undefined;
      if (cached) this.emit(subscriber, { ...cached });

      const unsubscribe = onSnapshot(
        itemDocRef,
        snapshot => {
          if (snapshot.exists()) {
            const item = { id: snapshot.id, ...snapshot.data() } as Item;
            if (uid) this.itemCache.set(`${uid}/${id}`, item);
            this.emit(subscriber, item);
          } else {
            if (uid) this.itemCache.delete(`${uid}/${id}`);
            this.emit(subscriber, undefined);
          }
        },
        error => this.fail(subscriber, error)
      );

      return unsubscribe;
    });
  }

  addItem(item: Item) {
    const itemsCollectionRef = this.itemsRef();

    return addDoc(itemsCollectionRef, {
      ...item,
      createdAt: Date.now()
    });
  }

  updateItem(item: Item) {
    const itemDocRef = this.itemRef(item.id!);

    return updateDoc(itemDocRef, {
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl || '',
      category: item.category || ''
    });
  }

  deleteItem(id: string) {
    const itemDocRef = this.itemRef(id);

    return deleteDoc(itemDocRef);
  }
}
