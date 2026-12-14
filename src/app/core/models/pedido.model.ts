import { ItemCarrinho } from './item-carrinho.model';

export interface EnderecoEntrega {
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  uf: string;
}

export interface ClientePedido {
  nome: string;
  email: string;
}

export interface Pedido {
  id: string | number;
  criadoEm: string;
  itens: ItemCarrinho[];
  total: number;
  status?: string;
  enderecoEntrega?: EnderecoEntrega;
  cliente?: ClientePedido;
}
