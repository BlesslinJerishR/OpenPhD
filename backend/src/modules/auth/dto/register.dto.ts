import { IsEmail, IsString, MinLength, MaxLength, IsOptional, Matches } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  fullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsOptional()
  @IsString()
  @Matches(/^(https?:\/\/)?(www\.)?orcid\.org\/\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i, {
    message: 'Invalid ORCID format',
  })
  orcid?: string;

  @IsOptional()
  @IsString()
  institution?: string;
}
