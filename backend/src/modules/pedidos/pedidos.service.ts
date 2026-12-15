import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PerfilUsuario } from '../auth/schemas/usuario.schema';
import { Livro, LivroDocument } from '../livros/schemas/livro.schema';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoStatusDto } from './dto/update-pedido-status.dto';
import { ItemPedido, Pedido, PedidoDocument, StatusPedido } from './schemas/pedido.schema';

interface QuantidadePorLivro {
  livroId: string;
  titulo: string;
  quantidade: number;
}

@Injectable()
export class PedidosService {
  constructor(
    @InjectModel(Pedido.name) private readonly pedidoModel: Model<PedidoDocument>,
    @InjectModel(Livro.name) private readonly livroModel: Model<LivroDocument>,
  ) {}

  async create(usuarioId: string, createPedidoDto: CreatePedidoDto): Promise<PedidoDocument> {
    const quantidadesAgrupadas = this.agruparQuantidadesPorLivro(createPedidoDto.itens);
    const idsLivros = Array.from(quantidadesAgrupadas.keys()).map((id) => new Types.ObjectId(id));

    const livrosEncontrados = await this.livroModel
      .find({ _id: { $in: idsLivros }, ativo: true })
      .lean()
      .exec();

    const mapaLivros = new Map(livrosEncontrados.map((l) => [l._id.toString(), l]));

    const itensProcessados: ItemPedido[] = [];
    const itensParaBaixa: QuantidadePorLivro[] = [];
    let total = 0;

    for (const [livroId, quantidade] of quantidadesAgrupadas.entries()) {
      const livro = mapaLivros.get(livroId);
      if (!livro) {
        throw new BadRequestException(
          `Livro com ID "${livroId}" não encontrado ou indisponível.`,
        );
      }
      if (livro.estoque < quantidade) {
        throw new BadRequestException(
          `Estoque insuficiente para "${livro.titulo}" (disponível: ${livro.estoque}).`,
        );
      }

      itensProcessados.push({
        livroId: new Types.ObjectId(livroId),
        titulo: livro.titulo,
        precoUnitario: livro.preco,
        quantidade,
      });

      itensParaBaixa.push({
        livroId,
        titulo: livro.titulo,
        quantidade,
      });

      total += livro.preco * quantidade;
    }

    const itensBaixados: QuantidadePorLivro[] = [];

    try {
      for (const item of itensParaBaixa) {
        const atualizado = await this.livroModel
          .findOneAndUpdate(
            {
              _id: new Types.ObjectId(item.livroId),
              ativo: true,
              estoque: { $gte: item.quantidade },
            },
            { $inc: { estoque: -item.quantidade } },
            { new: true },
          )
          .exec();

        if (!atualizado) {
          throw new BadRequestException(
            `Estoque insuficiente para "${item.titulo}" durante a confirmação do pedido.`,
          );
        }

        itensBaixados.push(item);
      }

      const totalArredondado = Number(total.toFixed(2));

      const pedido = await this.pedidoModel.create({
        usuarioId: new Types.ObjectId(usuarioId),
        itens: itensProcessados,
        total: totalArredondado,
        enderecoEntrega: {
          ...createPedidoDto.enderecoEntrega,
          uf: createPedidoDto.enderecoEntrega.uf.toUpperCase(),
        },
      });

      return pedido;
    } catch (error) {
      await this.estornarEstoque(itensBaixados);
      throw error;
    }
  }

  async findAllByUsuario(usuarioId: string): Promise<PedidoDocument[]> {
    return this.pedidoModel
      .find({ usuarioId: new Types.ObjectId(usuarioId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllAdmin(): Promise<PedidoDocument[]> {
    return this.pedidoModel
      .find()
      .populate('usuarioId', 'nome email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string, usuarioId: string, perfil: PerfilUsuario): Promise<PedidoDocument> {
    const pedido = await this.pedidoModel.findById(id).exec();
    if (!pedido) {
      throw new NotFoundException(`Pedido com ID "${id}" não encontrado.`);
    }

    if (perfil !== PerfilUsuario.ADMIN && pedido.usuarioId.toString() !== usuarioId) {
      throw new ForbiddenException('Você não tem permissão para visualizar este pedido.');
    }

    return pedido;
  }

  async updateStatus(
    id: string,
    updateStatusDto: UpdatePedidoStatusDto,
    usuarioId: string,
    perfil: PerfilUsuario,
  ): Promise<PedidoDocument> {
    const pedido = await this.findOne(id, usuarioId, perfil);
    const statusAnterior = pedido.status;
    pedido.status = updateStatusDto.status;
    const atualizado = await pedido.save();

    if (
      statusAnterior !== StatusPedido.CANCELADO &&
      updateStatusDto.status === StatusPedido.CANCELADO
    ) {
      await this.estornarEstoque(
        pedido.itens.map((item) => ({
          livroId: item.livroId.toString(),
          titulo: item.titulo,
          quantidade: item.quantidade,
        })),
      );
    }

    return atualizado;
  }

  async remove(id: string, usuarioId: string, perfil: PerfilUsuario): Promise<void> {
    const pedido = await this.findOne(id, usuarioId, perfil);
    await this.pedidoModel.findByIdAndDelete(pedido._id).exec();
  }

  private agruparQuantidadesPorLivro(
    itens: CreatePedidoDto['itens'],
  ): Map<string, number> {
    const mapa = new Map<string, number>();
    for (const item of itens) {
      mapa.set(item.livroId, (mapa.get(item.livroId) ?? 0) + item.quantidade);
    }
    return mapa;
  }

  private async estornarEstoque(itens: QuantidadePorLivro[]): Promise<void> {
    if (itens.length === 0) return;

    await Promise.all(
      itens.map((item) =>
        this.livroModel
          .updateOne(
            { _id: new Types.ObjectId(item.livroId) },
            { $inc: { estoque: item.quantidade } },
          )
          .exec(),
      ),
    );
  }
}
