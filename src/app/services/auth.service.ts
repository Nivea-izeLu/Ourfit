import { BehaviorSubject } from 'rxjs';
import { ApplicationRef, Injectable, NgZone } from '@angular/core';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, updateEmail, updatePassword, User } from 'firebase/auth';
import { environment } from '../../environments/environment';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseApp = getApps().length ? getApp() : initializeApp(environment.firebaseConfig);
const auth = getAuth(firebaseApp);

@Injectable({ providedIn: 'root' })
export class AuthService {
  usuario: User | null = auth.currentUser;
  readonly usuario$ = new BehaviorSubject<User | null>(auth.currentUser);
  pronto: Promise<void>;
  constructor(private zone: NgZone, private appRef: ApplicationRef) {
    this.pronto = new Promise(resolve => {
      const unsubscribe = onAuthStateChanged(auth, user => {
        this.zone.run(() => { this.usuario = user; this.usuario$.next(user); queueMicrotask(() => this.appRef.tick()); });
        resolve();
        if (user) void this.sincronizarPerfilPublico(user).catch(e => console.warn('Perfil público indisponível:', e));
      });
      // Mantém o observador ativo para atualizar o perfil após login/logout.
      void unsubscribe;
    });
  }
  private async sincronizarPerfilPublico(u: User) {
    if (!u.displayName) return;
    await setDoc(doc(getFirestore(firebaseApp), 'publicProfiles', u.uid), {
      nome: u.displayName,
      nomeBusca: u.displayName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(),
      foto: u.photoURL || '',
      atualizadoEm: Date.now()
    }, { merge: true });
  }
  async publicarPerfil() {
    const u = auth.currentUser;
    if (u) await this.sincronizarPerfilPublico(u);
  }
  async cadastrar(nome: string, email: string, senha: string) {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), senha);
    await updateProfile(cred.user, { displayName: nome.trim() });
    this.zone.run(() => { this.usuario = auth.currentUser; this.usuario$.next(this.usuario); queueMicrotask(() => this.appRef.tick()); });
    await this.publicarPerfil().catch(e => console.warn('Perfil público:', e));
  }
  async entrar(email: string, senha: string) {
    await signInWithEmailAndPassword(auth, email.trim(), senha);
    this.zone.run(() => { this.usuario = auth.currentUser; this.usuario$.next(this.usuario); queueMicrotask(() => this.appRef.tick()); });
    await this.publicarPerfil().catch(e => console.warn('Perfil público:', e));
  }
  async atualizar(nome: string, email: string, senha?: string) {
    const u = auth.currentUser;
    if (!u) throw new Error('Faça login para editar seu perfil.');
    if (nome.trim() !== (u.displayName || '')) await updateProfile(u, { displayName: nome.trim() });
    if (email.trim() !== u.email) await updateEmail(u, email.trim());
    if (senha) await updatePassword(u, senha);
    this.zone.run(() => { this.usuario = auth.currentUser; this.usuario$.next(this.usuario); queueMicrotask(() => this.appRef.tick()); });
    await this.publicarPerfil().catch(e => console.warn('Perfil público:', e));
  }
  async sair() {
    this.zone.run(() => { this.usuario$.next(null); this.usuario = null; queueMicrotask(() => this.appRef.tick()); });
    await signOut(auth);
  }
  get nome() { const u = this.usuario$.value; return u?.displayName || u?.email?.split('@')[0] || ''; }
  get email() { return this.usuario$.value?.email || ''; }
  get foto() { return this.usuario$.value?.photoURL || ''; }
  async removerFoto() {
    const usuario = auth.currentUser;
    if (!usuario) throw new Error('Faça login antes de remover a foto.');
    await updateProfile(usuario, { photoURL: null });
    this.zone.run(() => { this.usuario = auth.currentUser; this.usuario$.next(this.usuario); queueMicrotask(() => this.appRef.tick()); });
    await this.publicarPerfil();
  }
  async definirFoto(url: string) {
    const usuario = auth.currentUser;
    if (!usuario) throw new Error('Faça login antes de alterar a foto.');
    await updateProfile(usuario, { photoURL: url });
    this.zone.run(() => { this.usuario = auth.currentUser; this.usuario$.next(this.usuario); queueMicrotask(() => this.appRef.tick()); });
    await this.publicarPerfil().catch(e => console.warn('Perfil público:', e));
  }
}
