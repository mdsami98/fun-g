import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class CashOutDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2)
  panelIndex?: number;
}
