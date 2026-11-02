import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../services/data';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-adicionar-peca',
  templateUrl: 'adicionar-peca.page.html',
  styleUrls: ['adicionar-peca.page.scss'],
  standalone: false,
})
export class AdicionarPecaPage {
  fotoSelecionada: File | null = null;
  previewFoto = '';
  salvando = false;
  nome = '';
  categoria = '';
  estilos: string[] = [];
  cor = '';
  estacao = '';

  categorias = ['Tops', 'Calças', 'Vestidos', 'Jaquetas', 'Saias', 'Shorts', 'Calçados', 'Acessórios'];
  listaEstilos = ['Casual', 'Social', 'Streetwear', 'Y2K', 'Goth', 'Alternativo', 'Romântico', 'Esportivo', 'Minimalista'];
  cores = ['#F5F5F5', '#1C1C1C', '#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#C4B5FD', '#F9A8D4', '#C68642', '#F0EDE6'];
  estacoes = ['Verão', 'Outono', 'Inverno', 'Primavera', 'Todas'];

  constructor(private router: Router, private data: DataService, private storage: StorageService) {}

  selecionarFoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5*1024*1024) {
      alert('Escolha JPEG, PNG ou WebP de até 5 MB.'); return;
    }
    this.fotoSelecionada = file;
    if (this.previewFoto) URL.revokeObjectURL(this.previewFoto);
    this.previewFoto = URL.createObjectURL(file);
  }
  alternarEstilo(e: string) {
    if (this.estilos.includes(e)) {
      this.estilos = this.estilos.filter(x => x !== e);
    } else if (this.estilos.length < 3) {
      this.estilos.push(e);
    }
  }

  voltar() {
    this.router.navigateByUrl('/tabs/tab2');
  }

  async salvar() {
    if (!this.nome || !this.categoria || !this.cor || !this.estacao || this.estilos.length === 0) {
      alert('Preencha todos os campos obrigatórios (*)');
      return;
    }
    if (this.salvando) return;
    this.salvando = true;
    try {
      const imageUrl = this.fotoSelecionada ? await this.storage.enviarImagem(this.fotoSelecionada, 'items') : '';
      await this.data.addItem({ name: this.nome.trim(), description: [this.categoria, ...this.estilos, this.cor, this.estacao].join(' · '), category: this.categoria, source: 'upload', imageUrl });
      alert('Peça salva no seu guarda-roupa!');
      this.router.navigateByUrl('/tabs/tab3');
    } catch (e) {
      console.error('Erro ao salvar peça:', e);
      alert(e instanceof Error ? e.message : 'Não foi possível salvar a peça.');
    } finally { this.salvando = false; }
  }
}