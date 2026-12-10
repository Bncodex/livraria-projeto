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

/** Contrato tipado para criação de livro (POST /api/v1/livros). */
export type CreateLivroPayload = Omit<Livro, 'id' | '_id'>;

/** Contrato tipado para atualização parcial de livro (PATCH /api/v1/livros/:id). */
export type UpdateLivroPayload = Partial<CreateLivroPayload>;
