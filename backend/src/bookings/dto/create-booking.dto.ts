import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateBookingDto {
  @IsNotEmpty()
  @IsNumber()
  eventId: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  ticketQuantity: number = 1;

  @IsOptional()
  @IsString()
  notes?: string;
}