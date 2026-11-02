export interface Pasta {
  id: number;
  nome: string;
  desc: string;
  fav: boolean;
  tags: string[];
  img: string;
  lookIds: number[];
}

export const LOOKS: {id:number;nome:string;estilo:string;ocasiao:string;ia:boolean;img:string}[] = [];
export const PASTAS: Pasta[] = [];
