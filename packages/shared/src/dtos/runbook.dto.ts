export class CreateRunbookDto {
  title!: string;
  content!: string;
  tags?: string[];
}

export class UpdateRunbookDto {
  title?: string;
  content?: string;
  tags?: string[];
}
