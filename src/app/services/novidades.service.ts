import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Item } from './data';
export interface Brecho { id:string; nome:string; end:string; distancia:number; latitude:number; longitude:number; }
export interface BuscaBrechos { locais:Brecho[]; localidade:string; center:{latitude:number;longitude:number}; aproximado:boolean; parcial?:boolean; fonte?:string; }
export interface LookGerado { titulo:string; descricao:string; ids:string[]; }
@Injectable({providedIn:'root'})
export class NovidadesService {
  constructor(private http:HttpClient) {}
  brechos(cep:string) { return this.http.get<BuscaBrechos>(`${environment.apiUrl}/brechos`,{params:{cep}}); }
  gerarLook(pecas:Item[],ocasiao:string) { return this.http.post<LookGerado>(`${environment.apiUrl}/looks/gerar`,{ocasiao,pecas:pecas.map(({id,name,category,description})=>({id,name,category,description}))}); }
}
