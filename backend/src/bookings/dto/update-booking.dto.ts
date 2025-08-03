import { IsOptional, IsNumber, IsString, IsEnum, Min } from 'class-validator';
import { BookingStatus } from '../booking.entity';

export class UpdateBookingDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  ticketQuantity?: number;

  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsOptional()
  @IsString()
  paymentId?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsNumber()
  totalAmount?: number;
}