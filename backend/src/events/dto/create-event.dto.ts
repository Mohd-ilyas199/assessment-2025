import { IsString, IsEnum, IsInt, IsDecimal, IsDateString, IsUrl, IsOptional, Min } from 'class-validator';
import { EventCategory } from '../event.entity';

export class CreateEventDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsDateString()
  date: string;

  @IsString()
  location: string;

  @IsEnum(EventCategory)
  category: EventCategory;

  @IsInt()
  @Min(1)
  availableTickets: number;

  @IsDecimal()
  @Min(0)
  ticketPrice: number;

  @IsUrl()
  @IsOptional()
  imageUrl?: string;
  startDate: string | number | Date;
  endDate: any;
}