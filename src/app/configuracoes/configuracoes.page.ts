import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { addIcons } from "ionicons";
import {
  arrowBackOutline,
  personOutline,
  moonOutline,
  eyeOutline,
  chevronForwardOutline,
  chevronDownOutline,
  sparklesOutline,
  colorPaletteOutline,
  bodyOutline,
  helpCircleOutline,
  documentTextOutline,
  logOutOutline,
} from "ionicons/icons";
import { TemaService } from "../services/tema.service";
import { AuthService } from "../services/auth.service";
import { StorageService } from "../services/storage.service";

@Component({
  selector: "app-configuracoes",
  templateUrl: "configuracoes.page.html",
  styleUrls: ["configuracoes.page.scss"],
  standalone: false,
})
export class ConfiguracoesPage implements OnInit {
  modo: "menu" | "perfil" = "menu";

  acessibilidadeAberta = false;
  modosDaltonismo = ["Normal", "Deuteranopia", "Protanopia", "Tritanopia"];
  descricoes: Record<string, string> = {
    Normal: "Esquema de cores padrão do app.",
    Deuteranopia: "Ajuste para daltonismo verde-vermelho (tipo mais comum).",
    Protanopia: "Ajuste para insensibilidade ao vermelho.",
    Tritanopia: "Ajuste para daltonismo azul-amarelo.",
  };

  confirmandoSaida = false;

  form = { nome: "", email: "", senha: "", senha2: "" };
  mostrarSenha = false;
  salvo = false;
  fotoErro = "";
  enviandoFoto = false;

  constructor(
    private router: Router,
    private tema: TemaService,
    public auth: AuthService,
    private storage: StorageService,
  ) {
    addIcons({
      arrowBackOutline,
      personOutline,
      moonOutline,
      eyeOutline,
      chevronForwardOutline,
      chevronDownOutline,
      sparklesOutline,
      colorPaletteOutline,
      bodyOutline,
      helpCircleOutline,
      documentTextOutline,
      logOutOutline,
    });
  }

  ngOnInit() {
    this.aplicarRota();
  }
  ionViewWillEnter() {
    this.aplicarRota();
  }
  private aplicarRota() {
    if (this.router.url.split("?")[0] === "/editar-perfil") this.abrirPerfil();
    else this.modo = "menu";
  }

  async selecionarFoto(event: Event) {
    this.fotoErro = "";
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      this.fotoErro = "Escolha uma imagem.";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.fotoErro = "A foto deve ter até 5 MB.";
      return;
    }
    this.enviandoFoto = true;
    try {
      const url = await this.storage.enviarImagem(file, "avatars");
      await this.auth.definirFoto(url);
    } catch (e) {
      console.error("Foto:", e);
      this.fotoErro =
        e instanceof Error ? e.message : "Não foi possível enviar a foto.";
    } finally {
      this.enviandoFoto = false;
    }
    input.value = "";
  }

  async removerFoto() {
    this.fotoErro = "";
    try {
      await this.auth.removerFoto();
    } catch (e) {
      this.fotoErro = "Não foi possível remover a foto do perfil.";
      console.error(e);
    }
  }

  abrirPerfil() {
    this.form.nome = this.auth.usuario?.displayName || "";
    this.form.email = this.auth.email;
    this.form.senha = "";
    this.form.senha2 = "";
    this.salvo = false;
    this.modo = "perfil";
  }

  get escuro() {
    return this.tema.escuro;
  }
  set escuro(v: boolean) {
    this.tema.definirEscuro(v);
  }

  get modoDaltonismo() {
    return this.tema.daltonismo;
  }
  set modoDaltonismo(v: string) {
    this.tema.definirDaltonismo(v);
  }

  get senhasDiferentes() {
    return !!this.form.senha2 && this.form.senha !== this.form.senha2;
  }

  voltar() {
    if (this.modo === "perfil") {
      if (this.router.url.split("?")[0] === "/editar-perfil") {
        this.router.navigateByUrl("/tabs/tab5");
      } else {
        this.modo = "menu";
      }
      this.salvo = false;
    } else {
      this.router.navigateByUrl("/tabs/tab5");
    }
  }

  irPremium() {
    this.router.navigateByUrl("/premium");
  }
  irTema() {
    this.router.navigateByUrl("/tema");
  }
  emBreve() {
    alert("Em breve!");
  }

  async salvar() {
    if (this.senhasDiferentes) return;
    try {
      await this.auth.atualizar(
        this.form.nome,
        this.form.email,
        this.form.senha || undefined,
      );
      this.salvo = true;
      this.form.senha = "";
      this.form.senha2 = "";
    } catch (e: any) {
      alert(
        e.code === "auth/requires-recent-login"
          ? "Por segurança, faça login novamente antes de mudar e-mail ou senha."
          : "Não foi possível atualizar o perfil.",
      );
    }
  }

  async sair() {
    await this.auth.sair();
    this.confirmandoSaida = false;
    this.router.navigateByUrl("/boas-vindas", { replaceUrl: true });
  }

  termosAberto = false;

  verTermos() {
    this.termosAberto = true;
  }
}
