import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join, resolve } from 'path';

export const MAX_CAPA_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_CAPA_MIME_TYPES = new Set<string>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export type FormatoCapa = 'jpg' | 'png' | 'webp';

export interface UploadedImageFile {
  mimetype: string;
  size: number;
  buffer: Buffer;
  originalname?: string;
}

export interface ResultadoUploadCapa {
  filename: string;
  url: string;
}

/**
 * Valida a assinatura binária (magic bytes) do arquivo para evitar spoofing de Content-Type.
 */
export function detectarFormatoImagem(buffer: Buffer): FormatoCapa | null {
  if (!buffer || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'webp';
  }

  return null;
}

/**
 * Valida e grava uma imagem de capa em disco usando nome aleatório seguro (UUID).
 */
export async function salvarCapaSegura(
  file: UploadedImageFile | undefined,
  uploadDir: string,
): Promise<ResultadoUploadCapa> {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new BadRequestException('Nenhum arquivo de imagem foi enviado.');
  }

  if (file.size > MAX_CAPA_SIZE_BYTES || file.buffer.length > MAX_CAPA_SIZE_BYTES) {
    throw new BadRequestException('A imagem excede o tamanho máximo permitido de 2 MB.');
  }

  if (!ALLOWED_CAPA_MIME_TYPES.has(file.mimetype)) {
    throw new BadRequestException('Formato inválido. Envie apenas JPG, PNG ou WebP.');
  }

  const formatoReal = detectarFormatoImagem(file.buffer);
  if (!formatoReal) {
    throw new BadRequestException(
      'O conteúdo do arquivo não corresponde a uma imagem JPG, PNG ou WebP válida.',
    );
  }

  const dirResolvido = resolve(uploadDir);
  await mkdir(dirResolvido, { recursive: true });

  const filename = `${randomUUID()}.${formatoReal}`;
  const destino = resolve(join(dirResolvido, filename));

  if (!destino.startsWith(dirResolvido)) {
    throw new BadRequestException('Caminho de destino inválido.');
  }

  await writeFile(destino, file.buffer);

  return {
    filename,
    url: `/uploads/capas/${filename}`,
  };
}
