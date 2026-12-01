import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({selector:'app-ajuda',templateUrl:'ajuda.page.html',styleUrls:['ajuda.page.scss'],standalone:false})
export class AjudaPage {
  constructor(private router:Router) {}
  voltar(){ this.router.navigateByUrl('/configuracoes'); }
  legal(tipo:string){ this.router.navigate(['/legal',tipo]); }
  perguntas = [
    {titulo:'Como cadastrar roupas?',texto:'Abra o guarda-roupa e escolha adicionar peça. Selecione uma foto, informe os dados e salve.'},
    {titulo:'Como montar um look com IA?',texto:'Abra o assistente e descreva a ocasião ou estilo desejado. As referências podem aparecer com fotos do Pexels. Toque em uma foto para explorá-la no aplicativo.'},
    {titulo:'Por que existe um limite na IA?',texto:'Para preservar os recursos gratuitos, o servidor aceita até 15 solicitações de chat por hora por endereço IP. Redes compartilhadas podem atingir o limite juntas. Aguarde a renovação do limite.'},
    {titulo:'Como planejar roupas no calendário?',texto:'Escolha uma data, crie um compromisso e selecione as peças do guarda-roupa que deseja usar. Salve o evento.'},
    {titulo:'Como encontrar brechós?',texto:'Na área de doações, informe o CEP. Selecione um resultado para localizar no mapa ou toque no ícone de localização para abrir o Google Maps.'},
    {titulo:'Como personalizar a aparência?',texto:'Em Configurações, abra Personalização de tema, escolha cor, fonte e modo e toque em Aplicar tema. As preferências ficam neste dispositivo.'},
    {titulo:'O que fazer se algo não carregar?',texto:'Confira sua conexão e tente novamente mais tarde. Algumas funções dependem de serviços externos que podem estar indisponíveis ou bloqueados pela rede.'},
    {titulo:'Como alterar meus dados?',texto:'Abra Configurações e Opções de perfil. Você pode atualizar sua foto, nome, e-mail e senha.'}
  ];
}
