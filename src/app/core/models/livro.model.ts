export interface Livro {
  id: string | number;
  _id?: string;
  titulo: string;
  autor: string;
  preco: number;
  imagem: string;
  sinopse: string;
  genero: string;
  estoque?: number;
  ativo?: boolean;
}
