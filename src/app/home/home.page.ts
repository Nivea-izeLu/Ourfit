
import { ChangeDetectorRef, Component, OnInit, OnDestroy } from "@angular/core";
import { Subscription } from "rxjs";

import { DataService, Item, Pasta } from "../services/data";
import { AuthService } from "../services/auth.service";
import { Router } from "@angular/router";
import { ChatOverlayService } from "../services/chat-overlay.service";
import { AlertController } from "@ionic/angular";

import { addIcons } from "ionicons";
import {
  addOutline,
  sparklesOutline,
  calendarOutline,
  chevronForwardOutline,
  chatbubbleOutline,
  shirtOutline,
  bodyOutline,
  womanOutline,
  footstepsOutline,
  diamondOutline,
  trashOutline,
  layersOutline,
} from "ionicons/icons";

@Component({
  selector: "app-home",
  templateUrl: "home.page.html",
  styleUrls: ["home.page.scss"],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  items: Item[] = [];
  favoritos: string[] = [];
  pastas:Pasta[]=[];
  private pastasSub?:Subscription;

  private authSub?: Subscription;
  private itemsSub?: Subscription;
  private favSub?: Subscription;
  private activeUid: string | null = null;

  dataHoje = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  categorias = [
    { nome: "Tops", icone: "shirt-outline" },
    { nome: "Calças", icone: "layers-outline" },
    { nome: "Vestidos", icone: "woman-outline" },
    { nome: "Calçados", icone: "footsteps-outline" },
    { nome: "Acessórios", icone: "diamond-outline" },
  ];

  // Iniciais do usuário autenticado
  get iniciais(): string {
    const nome = (this.auth.nome || "").trim();

    if (!nome) return "?";

    return nome
      .split(/\s+/)
      .slice(0, 2)
      .map(parte => parte.charAt(0))
      .join("")
      .toUpperCase();
  }

  constructor(
    private dataService: DataService,
    public auth: AuthService,
    private router: Router,
    private alertController: AlertController,
    public chatOverlay: ChatOverlayService, private cdr: ChangeDetectorRef,
  ) {
    addIcons({
      addOutline,
      sparklesOutline,
      calendarOutline,
      chevronForwardOutline,
      chatbubbleOutline,
      shirtOutline,
      bodyOutline,
      womanOutline,
      footstepsOutline,
      diamondOutline,
      trashOutline,
      layersOutline,
    });
  }

  ngOnInit() {
    this.authSub = this.auth.usuario$.subscribe(usuario => {
      const uid = usuario?.uid || null;

      if (this.activeUid === uid) return;

      this.activeUid = uid;
      this.atualizar();
    });
  }

  ionViewWillEnter() {
    this.atualizar();
  }

  atualizar() {
    // Encerra as consultas anteriores
    this.itemsSub?.unsubscribe();
    this.favSub?.unsubscribe();
    this.pastasSub?.unsubscribe();

    // Limpa os dados da conta anterior
    this.items = [];
    this.favoritos = [];this.pastas=[];this.cdr.markForCheck();

    const uid = this.auth.usuario?.uid;

    if (!uid) return;

    this.pastasSub=this.dataService.getFolders().subscribe({next:pastas=>{if(this.auth.usuario?.uid===uid){this.pastas=[...pastas];this.cdr.markForCheck();}},error:e=>console.error("Coleções:",e)});
    // Carrega somente as peças da conta atual
    this.itemsSub = this.dataService.getItems().subscribe({
      next: res => {
        if (this.auth.usuario?.uid === uid) {
          this.items = [...res];this.cdr.markForCheck();
        }
      },
      error: e => console.error("Peças:", e),
    });

    // Carrega somente os favoritos da conta atual
    this.favSub = this.dataService.getFavorites().subscribe({
      next: fav => {
        if (this.auth.usuario?.uid === uid) {
          this.favoritos = [...fav];this.cdr.markForCheck();
        }
      },
      error: e => console.error("Favoritos:", e),
    });
  }

  ngOnDestroy() {
    this.authSub?.unsubscribe();
    this.itemsSub?.unsubscribe();
    this.favSub?.unsubscribe();
    this.pastasSub?.unsubscribe();
  }

  irPara(rota: string) {
    this.router.navigateByUrl(rota);
  }

  addItem() {
    this.router.navigateByUrl("/adicionar-peca");
  }

  editItem(item: Item) {
    this.router.navigateByUrl(`/item-detail/${item.id}`);
  }

  async deleteItem(id: string) {
    const alert = await this.alertController.create({
      header: "Confirmar Exclusão",
      message: "Tem certeza que deseja excluir?",
      buttons: [
        {
          text: "Cancelar",
          role: "cancel",
          cssClass: "secondary",
        },
        {
          text: "Excluir",
          handler: () => {
            this.dataService.deleteItem(id);
          },
        },
      ],
    });

    await alert.present();
  }
}
