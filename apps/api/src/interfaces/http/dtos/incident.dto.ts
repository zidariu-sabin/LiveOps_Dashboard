import { IsString, IsEnum, IsOptional, IsNumber, MinLength } from 'class-validator';
import { CreateIncidentDto, UpdateIncidentDto, IncidentSeverity, IncidentStatus } from '@liveops/shared';

export class ApiCreateIncidentDto extends CreateIncidentDto {
  @IsString()
  @MinLength(3)
  declare title: string;

  @IsString()
  @MinLength(5)
  declare description: string;

  @IsEnum(IncidentSeverity)
  declare severity: IncidentSeverity;

  @IsOptional()
  @IsEnum(IncidentStatus)
  declare status?: IncidentStatus;
}

export class ApiUpdateIncidentDto extends UpdateIncidentDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  declare title?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  declare description?: string;

  @IsOptional()
  @IsEnum(IncidentStatus)
  declare status?: IncidentStatus;

  @IsOptional()
  @IsEnum(IncidentSeverity)
  declare severity?: IncidentSeverity;

  @IsNumber()
  declare version: number;
}
