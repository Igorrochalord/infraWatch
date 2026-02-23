import { IsEnum, IsIP, IsNotEmpty, IsString, MinLength } from 'class-validator';

enum Environment {
  PROD = 'prod',
  STAGING = 'staging',
  DEV = 'dev',
}

export class CreateServerDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @MinLength(10)
  apiKey!: string;

  @IsIP()
  ip!: string;

  @IsEnum(Environment)
  environment!: 'prod' | 'staging' | 'dev';
}
