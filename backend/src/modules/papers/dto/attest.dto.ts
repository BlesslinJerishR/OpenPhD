import { IsString, MinLength, MaxLength } from 'class-validator';

export class AttestDto {
  @IsString()
  @MinLength(20)
  @MaxLength(1000)
  statement: string;
}
