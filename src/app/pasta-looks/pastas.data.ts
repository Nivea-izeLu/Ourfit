export interface Pasta {
  id: number;
  nome: string;
  desc: string;
  fav: boolean;
  tags: string[];
  img: string;
  lookIds: number[];
}

export const LOOKS = [
  { id: 1, nome: 'Minimalista Clean', estilo: 'Minimalista', ocasiao: 'Trabalho', ia: true, img: '1581044777550-4cfa60707c03' },
  { id: 2, nome: 'Fim de Semana Fácil', estilo: 'Casual', ocasiao: 'Lazer', ia: false, img: '1529139574466-a303027c1d8b' },
  { id: 3, nome: 'Noite Romântica', estilo: 'Romântico', ocasiao: 'Noite', ia: true, img: '1515886657613-9f3515b0c78f' },
  { id: 4, nome: 'Streetwear Urbano', estilo: 'Streetwear', ocasiao: 'Casual', ia: true, img: '1552902865-b72c031ac5ea' },
];

export const PASTAS: Pasta[] = [
  { id: 1, nome: 'Looks de Trabalho', desc: 'Combinações para o escritório', fav: true, tags: ['trabalho', 'social'], img: '1581044777550-4cfa60707c03', lookIds: [1, 2] },
  { id: 2, nome: 'Noite e Balada', desc: 'Para arrasar nas saídas noturnas', fav: true, tags: ['noite', 'festa'], img: '1515886657613-9f3515b0c78f', lookIds: [3] },
  { id: 3, nome: 'Casual do Dia a Dia', desc: 'Confortável e despojado', fav: false, tags: ['casual', 'conforto'], img: '1529139574466-a303027c1d8b', lookIds: [2, 4] },
  { id: 4, nome: 'Streetwear Urbano', desc: 'Estilo das ruas', fav: false, tags: ['streetwear'], img: '1552902865-b72c031ac5ea', lookIds: [4] },
];