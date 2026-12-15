import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { PerfilUsuario } from '../auth/schemas/usuario.schema';
import { Livro } from '../livros/schemas/livro.schema';
import { PedidosService } from './pedidos.service';
import { Pedido, StatusPedido } from './schemas/pedido.schema';

describe('PedidosService', () => {
  let service: PedidosService;

  const livroId = new Types.ObjectId().toString();
  const usuarioId = new Types.ObjectId().toString();
  const outroUsuarioId = new Types.ObjectId().toString();

  const mockPedidoModel = {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };

  const mockLivroModel = {
    find: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PedidosService,
        { provide: getModelToken(Pedido.name), useValue: mockPedidoModel },
        { provide: getModelToken(Livro.name), useValue: mockLivroModel },
      ],
    }).compile();

    service = module.get<PedidosService>(PedidosService);
  });

  it('deve calcular o total no servidor, dar baixa no estoque e criar o pedido', async () => {
    mockLivroModel.find.mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(livroId),
          titulo: 'O Pequeno Príncipe',
          preco: 39.9,
          estoque: 5,
        },
      ]),
    });

    mockLivroModel.findOneAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(livroId),
        estoque: 3,
      }),
    });

    mockPedidoModel.create.mockImplementation((data) => Promise.resolve(data));

    const pedido = await service.create(usuarioId, {
      itens: [{ livroId, quantidade: 2 }],
      enderecoEntrega: {
        cep: '01001000',
        endereco: 'Praça da Sé',
        numero: '100',
        bairro: 'Sé',
        cidade: 'São Paulo',
        uf: 'sp',
      },
    });

    expect(pedido.total).toBe(79.8);
    expect(pedido.enderecoEntrega.uf).toBe('SP');
    expect(mockLivroModel.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: expect.any(Types.ObjectId),
        ativo: true,
        estoque: { $gte: 2 },
      },
      { $inc: { estoque: -2 } },
      { new: true },
    );
  });

  it('deve estornar o estoque já baixado se a criação do pedido falhar', async () => {
    mockLivroModel.find.mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(livroId),
          titulo: 'O Pequeno Príncipe',
          preco: 39.9,
          estoque: 5,
        },
      ]),
    });

    mockLivroModel.findOneAndUpdate.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(livroId), estoque: 3 }),
    });
    mockLivroModel.updateOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    });
    mockPedidoModel.create.mockRejectedValue(new Error('Falha no banco'));

    await expect(
      service.create(usuarioId, {
        itens: [{ livroId, quantidade: 2 }],
        enderecoEntrega: {
          cep: '01001000',
          endereco: 'Praça da Sé',
          numero: '100',
          bairro: 'Sé',
          cidade: 'São Paulo',
          uf: 'SP',
        },
      }),
    ).rejects.toThrow('Falha no banco');

    expect(mockLivroModel.updateOne).toHaveBeenCalledWith(
      { _id: expect.any(Types.ObjectId) },
      { $inc: { estoque: 2 } },
    );
  });

  it('deve estornar o estoque quando o status do pedido mudar para cancelado', async () => {
    const saveMock = jest.fn().mockResolvedValue({
      _id: new Types.ObjectId(),
      status: StatusPedido.CANCELADO,
    });

    mockPedidoModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(),
        usuarioId: new Types.ObjectId(usuarioId),
        status: StatusPedido.CONFIRMADO,
        itens: [
          {
            livroId: new Types.ObjectId(livroId),
            titulo: 'O Pequeno Príncipe',
            precoUnitario: 39.9,
            quantidade: 2,
          },
        ],
        save: saveMock,
      }),
    });
    mockLivroModel.updateOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    });

    await service.updateStatus(
      new Types.ObjectId().toString(),
      { status: StatusPedido.CANCELADO },
      usuarioId,
      PerfilUsuario.ADMIN,
    );

    expect(saveMock).toHaveBeenCalled();
    expect(mockLivroModel.updateOne).toHaveBeenCalledWith(
      { _id: expect.any(Types.ObjectId) },
      { $inc: { estoque: 2 } },
    );
  });

  it('deve lançar BadRequestException quando o estoque for insuficiente', async () => {
    mockLivroModel.find.mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(livroId),
          titulo: 'O Pequeno Príncipe',
          preco: 39.9,
          estoque: 1,
        },
      ]),
    });

    await expect(
      service.create(usuarioId, {
        itens: [{ livroId, quantidade: 3 }],
        enderecoEntrega: {
          cep: '01001000',
          endereco: 'Praça da Sé',
          numero: '100',
          bairro: 'Sé',
          cidade: 'São Paulo',
          uf: 'SP',
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('deve lançar ForbiddenException (403) se leitor tentar acessar pedido de outro usuário', async () => {
    mockPedidoModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        _id: new Types.ObjectId(),
        usuarioId: new Types.ObjectId(outroUsuarioId),
        status: StatusPedido.CONFIRMADO,
      }),
    });

    await expect(
      service.findOne(new Types.ObjectId().toString(), usuarioId, PerfilUsuario.LEITOR),
    ).rejects.toThrow(ForbiddenException);
  });
});
