import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { PASTAS, Pasta } from "../pasta-looks/pastas.data";

@Component({
  selector: "app-tab2",
  templateUrl: "tab2.page.html",
  styleUrls: ["tab2.page.scss"],
  standalone: false,
})
export class Tab2Page {
  pastas: Pasta[] = PASTAS;

  constructor(private router: Router) {}

  img(id: string, w = 400, h = 500) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
  }

  abrir(p: Pasta) {
    this.router.navigateByUrl("/pasta-looks/" + p.id);
  }

  novaPasta() {
    const nome = prompt("Nome da pasta:");
    if (nome) {
      this.pastas.push({
        id: Date.now(),
        nome,
        desc: "Nova pasta",
        fav: false,
        tags: [],
        img: "",
        lookIds: [],
      });
    }
  }
}