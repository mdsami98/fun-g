import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class PlaceBetDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2)
  panelIndex?: number;
}
