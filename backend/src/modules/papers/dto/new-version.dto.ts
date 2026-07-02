import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class NewVersionDto {
  @IsOptional()
  @IsString()
  @MinLength(50)
  abstract?: string;

  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  changelog?: string;
}
