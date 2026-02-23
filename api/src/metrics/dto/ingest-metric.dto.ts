import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class NetworkDto {
  @IsNumber()
  @Min(0)
  sent!: number;

  @IsNumber()
  @Min(0)
  recv!: number;
}

export class IngestMetricDto {
  @IsString()
  @IsNotEmpty()
  apiKey!: string;

  @IsString()
  @IsNotEmpty()
  hostname!: string;

  @IsOptional()
  @IsString()
  os?: string;

  @IsOptional()
  @IsString()
  ip?: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  cpu!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  memory!: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  disk!: number;

  @IsObject()
  @ValidateNested()
  @Type(() => NetworkDto)
  network!: NetworkDto;

  @IsNumber()
  @Min(0)
  uptime!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  processes?: number;
}
