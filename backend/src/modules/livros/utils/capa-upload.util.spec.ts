import { BadRequestException } from '@nestjs/common';
import { mkdtemp, rm, stat } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  MAX_CAPA_SIZE_BYTES,
  detectarFormatoImagem,
  salvarCapaSegura,
} from './capa-upload.util';

describe('capa-upload.util', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'livraria-capas-'));
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('deve detectar magic bytes de PNG, JPEG e WebP', () => {
    const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const jpgBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const webpBuffer = Buffer.from('RIFF1234WEBP', 'ascii');
    const invalido = Buffer.from('<script>alert(1)</script>', 'ascii');

    expect(detectarFormatoImagem(pngBuffer)).toBe('png');
    expect(detectarFormatoImagem(jpgBuffer)).toBe('jpg');
    expect(detectarFormatoImagem(webpBuffer)).toBe('webp');
    expect(detectarFormatoImagem(invalido)).toBeNull();
  });

  it('deve salvar imagem válida com nome UUID seguro', async () => {
    const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

    const resultado = await salvarCapaSegura(
      {
        mimetype: 'image/png',
        size: pngBuffer.length,
        buffer: pngBuffer,
        originalname: '../../../malicioso.png',
      },
      tempDir,
    );

    expect(resultado.filename).toMatch(/^[0-9a-f-]+\.png$/);
    expect(resultado.url).toBe(`/uploads/capas/${resultado.filename}`);

    const info = await stat(join(tempDir, resultado.filename));
    expect(info.isFile()).toBe(true);
  });

  it('deve rejeitar arquivo com MIME falsificado (spoofing)', async () => {
    const htmlFalso = Buffer.from('<html><body>xss</body></html>', 'ascii');

    await expect(
      salvarCapaSegura(
        {
          mimetype: 'image/png',
          size: htmlFalso.length,
          buffer: htmlFalso,
        },
        tempDir,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('deve rejeitar arquivo maior que 2 MB', async () => {
    const grande = Buffer.alloc(MAX_CAPA_SIZE_BYTES + 1, 0xff);

    await expect(
      salvarCapaSegura(
        {
          mimetype: 'image/jpeg',
          size: grande.length,
          buffer: grande,
        },
        tempDir,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
