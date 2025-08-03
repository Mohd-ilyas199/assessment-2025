import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  ParseIntPipe,
  ValidationPipe,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/users.entity';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(
    @Body(ValidationPipe) createBookingDto: CreateBookingDto, 
    @Request() req
  ) {
    return this.bookingsService.create(createBookingDto, req.user.userId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('my-bookings')
  getMyBookings(@Request() req) {
    return this.bookingsService.findUserBookings(req.user.userId);
  }

  @Get('stats')
  getStats(@Request() req, @Query('userId', new ParseIntPipe({ optional: true })) userId?: number) {
    // Admin can get stats for any user, others can only get their own
    const targetUserId = req.user.role === UserRole.ADMIN && userId ? userId : req.user.userId;
    return this.bookingsService.getBookingStats(targetUserId);
  }

  @Get('event/:eventId')
  getEventBookings(@Param('eventId', ParseIntPipe) eventId: number, @Request() req) {
    return this.bookingsService.findEventBookings(eventId, req.user.userId, req.user.role);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(ValidationPipe) updateBookingDto: UpdateBookingDto,
    @Request() req
  ) {
    return this.bookingsService.update(id, updateBookingDto, req.user.userId, req.user.role);
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.cancel(id, req.user.userId, req.user.role);
  }

  @Patch(':id/confirm')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  confirm(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.confirm(id);
  }

  @Patch(':id/complete')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.complete(id);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.bookingsService.remove(id, req.user.userId, req.user.role);
  }
}