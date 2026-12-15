import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { join } from 'path';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PerfilUsuario } from '../auth/schemas/usuario.schema';
import { CreateLivroDto } from './dto/create-livro.dto';
import { QueryLivroDto } from './dto/query-livro.dto';
import { UpdateLivroDto } from './dto/update-livro.dto';
import { LivrosService } from './livros.service';
import {
  MAX_CAPA_SIZE_BYTES,
  ResultadoUploadCapa,
  UploadedImageFile,
  salvarCapaSegura,
} from './utils/capa-upload.util';

@ApiTags('Livros')
@Controller('livros')
export class LivrosController {
  constructor(private readonly livrosService: LivrosService) {}

  @Post('capa')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @UseInterceptors(
    FileInterceptor('arquivo', {
      limits: { fileSize: MAX_CAPA_SIZE_BYTES },
    }),
  )
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        arquivo: { type: 'string', format: 'binary' },
      },
      required: ['arquivo'],
    },
  })
  @ApiOperation({ summary: 'Faz upload seguro de imagem de capa de livro (Admin)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Capa enviada com sucesso.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Arquivo inválido ou maior que 2 MB.' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token JWT ausente ou inválido.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Acesso restrito a administradores.' })
  uploadCapa(@UploadedFile() arquivo: UploadedImageFile): Promise<ResultadoUploadCapa> {
    const uploadDir = join(process.cwd(), 'uploads', 'capas');
    return salvarCapaSegura(arquivo, uploadDir);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cadastra um novo livro no catálogo (Admin)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Livro criado com sucesso.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Dados de entrada inválidos.' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token JWT ausente ou inválido.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Acesso restrito a administradores.' })
  create(@Body() createLivroDto: CreateLivroDto) {
    return this.livrosService.create(createLivroDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
  @ApiOperation({ summary: 'Lista livros do catálogo com paginação e filtros' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Lista paginada de livros retornada com sucesso.' })
  findAll(@Query() query: QueryLivroDto) {
    return this.livrosService.findAll(query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'public, max-age=60, stale-while-revalidate=120')
  @ApiOperation({ summary: 'Busca um livro específico pelo ObjectId' })
  @ApiParam({ name: 'id', description: 'ObjectId do livro no MongoDB' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Livro encontrado.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'ObjectId inválido.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Livro não encontrado.' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.livrosService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Atualiza parcialmente os dados de um livro (Admin)' })
  @ApiParam({ name: 'id', description: 'ObjectId do livro no MongoDB' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Livro atualizado com sucesso.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'ObjectId ou payload inválido.' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token JWT ausente ou inválido.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Acesso restrito a administradores.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Livro não encontrado.' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateLivroDto: UpdateLivroDto,
  ) {
    return this.livrosService.update(id, updateLivroDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth('JWT-auth')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove um livro do catálogo (Admin)' })
  @ApiParam({ name: 'id', description: 'ObjectId do livro no MongoDB' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Livro removido com sucesso.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'ObjectId inválido.' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token JWT ausente ou inválido.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Acesso restrito a administradores.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Livro não encontrado.' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.livrosService.remove(id);
  }
}
