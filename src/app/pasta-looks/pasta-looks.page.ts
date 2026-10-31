import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { addIcons } from "ionicons";
import { shirtOutline } from "ionicons/icons";
import { LOOKS, PASTAS, Pasta } from "./pastas.data";

@Component({
  selector: "app-pasta-looks",
  templateUrl: "pasta-looks.page.html",
  styleUrls: ["pasta-looks.page.scss"],
  standalone: false,
})
export class PastaLooksPage implements OnInit {
  pasta: Pasta | undefined;
  looks: typeof LOOKS = [];
  marcado: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
  ) {
    addIcons({ shirtOutline });
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) =>
      this.carregar(Number(params.get("id"))),
    );
  }

  ionViewWillEnter() {
    this.carregar(Number(this.route.snapshot.paramMap.get("id")));
  }

  carregar(id: number) {
    this.pasta = PASTAS.find((p) => p.id === id);
    this.looks = this.pasta
      ? LOOKS.filter((l) => this.pasta!.lookIds.includes(l.id))
      : [];
  }

  img(id: string, w = 800, h = 400) {
    if (id.startsWith("data:")) return id;
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
  }

  voltar() {
    this.router.navigateByUrl("/tabs/tab2");
  }

  aoEscolher(ev: Event) {
    const arquivo = (ev.target as HTMLInputElement).files?.[0];
    if (!arquivo || !this.pasta) return;
    const nome = prompt("Nome do look:") || "Novo look";
    const leitor = new FileReader();
    leitor.onload = () => {
      const novo = {
        id: Date.now(),
        nome,
        estilo: "Personalizado",
        ocasiao: "Livre",
        ia: false,
        img: leitor.result as string,
      };
      LOOKS.push(novo);
      this.pasta!.lookIds.push(novo.id);
      this.carregar(this.pasta!.id);
    };
    leitor.readAsDataURL(arquivo);
  }

  usarHoje(look: any) {
    this.marcado = look.id;
    setTimeout(() => (this.marcado = null), 2500);
  }
}
