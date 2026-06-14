import { Transform } from 'class-transformer';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export const ALLOWED_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export class SizeQueryDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @IsNotEmpty()
  @IsIn(ALLOWED_SIZES)
  size: string;
}
