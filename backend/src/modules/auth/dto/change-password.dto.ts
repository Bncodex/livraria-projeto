import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'senhaAtual123', description: 'Senha atual do usuário' })
  @IsString({ message: 'A senha atual deve ser um texto.' })
  @IsNotEmpty({ message: 'A senha atual é obrigatória.' })
  @MaxLength(72, { message: 'A senha atual excede o limite permitido.' })
  senhaAtual!: string;

  @ApiProperty({ example: 'novaSenha456', minLength: 6, description: 'Nova senha (mín. 6 caracteres)' })
  @IsString({ message: 'A nova senha deve ser um texto.' })
  @MinLength(6, { message: 'A nova senha deve ter no mínimo 6 caracteres.' })
  @MaxLength(72, { message: 'A nova senha deve ter no máximo 72 caracteres.' })
  novaSenha!: string;
}
