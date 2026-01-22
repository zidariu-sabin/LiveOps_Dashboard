import { IsString, IsOptional, IsArray } from 'class-validator';
import { CreateRunbookDto, UpdateRunbookDto } from '@liveops/shared';


export class ApiCreateRunbookDto extends CreateRunbookDto {
  @IsString()
  declare title: string;

  @IsString()
  declare content: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  declare tags?: string[];
}

export class ApiUpdateRunbookDto extends UpdateRunbookDto {
  @IsOptional()
  @IsString()
  declare title?: string;

  @IsOptional()
  @IsString()
  declare content?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  declare tags?: string[];
}
