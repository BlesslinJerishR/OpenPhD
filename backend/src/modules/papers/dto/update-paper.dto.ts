import {
  IsString,
  IsArray,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  ArrayMinSize,
} from 'class-validator';
import { PaperStatus } from '../../../entities';

export class UpdatePaperDto {
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(320)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(50)
  abstract?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  doi?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  keywords?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  authors?: string[];

  @IsOptional()
  @IsString()
  fieldOfStudy?: string;

  @IsOptional()
  @IsString()
  language?: string;

  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @IsOptional()
  @IsString()
  sourceUrl?: string;

  @IsOptional()
  @IsEnum(PaperStatus)
  status?: PaperStatus;

  @IsOptional()
  @IsString()
  changelog?: string;
}
