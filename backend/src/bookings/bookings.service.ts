import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { EventsService } from '../events/events.service';
import { UserRole } from '../users/users.entity';
import { EventStatus } from '../events/event.entity';
import { EmailService } from '../email/email.service'; // Import EmailService
import { UsersService } from '../users/users.service'; // Import UsersService

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private eventsService: EventsService,
    private emailService: EmailService, // Inject EmailService
    private usersService: UsersService, // Inject UsersService
  ) {}

 async create(createBookingDto: CreateBookingDto, userId: number): Promise<Booking> {
  try {
    console.log('=== BOOKING CREATION DEBUG ===');
    console.log('Input data:', { createBookingDto, userId });

    // Step 1: Fetch event
    console.log('Step 1: Fetching event...');
    const event = await this.eventsService.findOne(createBookingDto.eventId);
    console.log('Event found:', {
      id: event.id,
      title: event.title,
      status: event.status,
      date: event.date,
      availableTickets: event.availableTickets,
      ticketPrice: event.ticketPrice
    });

    // Step 2: Check event status
    console.log('Step 2: Checking event status...');
    if (event.status !== EventStatus.APPROVED) {
      console.log(`Event status check failed: ${event.status} !== ${EventStatus.APPROVED}`);
      throw new BadRequestException('Event is not available for booking');
    }
    console.log('✓ Event status is approved');

    // Step 3: Check event date
    console.log('Step 3: Checking event date...');
    const eventDate = new Date(event.date);
    const now = new Date();
    console.log('Date comparison:', { eventDate, now, isPast: eventDate < now });
    
    if (eventDate < now) {
      throw new BadRequestException('Cannot book past events');
    }
    console.log('✓ Event date is in future');

    // Step 4: Check available tickets
    console.log('Step 4: Checking available tickets...');
    const existingBookings = await this.bookingsRepository.find({
      where: { eventId: createBookingDto.eventId, status: BookingStatus.CONFIRMED }
    });
    console.log('Existing confirmed bookings:', existingBookings.length);

    const bookedTickets = existingBookings.reduce((sum, booking) => sum + booking.ticketQuantity, 0);
    const availableTickets = event.availableTickets - bookedTickets;
    console.log('Ticket availability:', { 
      totalTickets: event.availableTickets, 
      bookedTickets, 
      availableTickets,
      requestedTickets: createBookingDto.ticketQuantity 
    });

    if (createBookingDto.ticketQuantity > availableTickets) {
      throw new BadRequestException(`Only ${availableTickets} tickets available`);
    }
    console.log('✓ Sufficient tickets available');

    // Step 5: Check existing user booking
    console.log('Step 5: Checking existing user booking...');
    const existingUserBooking = await this.bookingsRepository.findOne({
      where: { 
        userId, 
        eventId: createBookingDto.eventId, 
        status: BookingStatus.CONFIRMED 
      }
    });
    console.log('Existing user booking:', existingUserBooking ? 'Found' : 'None');

    if (existingUserBooking) {
      throw new BadRequestException('You already have a confirmed booking for this event');
    }
    console.log('✓ No existing user booking');

    // Step 6: Calculate total amount
    console.log('Step 6: Calculating total amount...');
    const ticketPrice = Number(event.ticketPrice);
    const ticketQuantity = createBookingDto.ticketQuantity || 1;
    const totalAmount = parseFloat((ticketPrice * ticketQuantity).toFixed(2));
    console.log('Amount calculation:', { 
      ticketPrice, 
      ticketQuantity, 
      totalAmount,
      ticketPriceType: typeof ticketPrice,
      totalAmountType: typeof totalAmount 
    });

    // Step 7: Create booking entity
    console.log('Step 7: Creating booking entity...');
    const bookingData = {
      eventId: createBookingDto.eventId,
      userId,
      ticketQuantity,
      totalAmount,
      notes: createBookingDto.notes,
      status: BookingStatus.CONFIRMED, // Auto-confirm for now
    };
    console.log('Booking data to create:', bookingData);

    const booking = this.bookingsRepository.create(bookingData);
    console.log('Booking entity created:', booking);

    // Step 8: Save booking
    console.log('Step 8: Saving booking to database...');
    const savedBooking = await this.bookingsRepository.save(booking);
    console.log('Booking saved successfully:', { id: savedBooking.id });

    // Step 9: Return full booking with relations
    console.log('Step 9: Fetching complete booking data...');
    const completeBooking = await this.findOne(savedBooking.id);
    console.log('Complete booking fetched');
    
    // Step 10: Send confirmation email
    console.log('Step 10: Sending confirmation email...');
    try {
      const user = await this.usersService.findOne(userId);
      const emailSent = await this.emailService.sendBookingConfirmation(
        user.email,
        user.name,
        completeBooking,
        event
      );
      console.log('Email send result:', emailSent);
    } catch (emailError) {
      console.error('Email sending failed but booking was successful:', emailError);
      // Don't throw error here - booking is already created
    }
    
    console.log('=== BOOKING CREATION SUCCESS ===');
    return completeBooking;

  } catch (error) {
    console.error('=== BOOKING CREATION ERROR ===');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    // If it's a known BadRequestException, re-throw it
    if (error instanceof BadRequestException || 
        error instanceof NotFoundException || 
        error instanceof ForbiddenException) {
      throw error;
    }
    
    // For database errors, provide more context
    if (error.code) {
      console.error('Database error code:', error.code);
      console.error('Database error detail:', error.detail);
      console.error('Database error constraint:', error.constraint);
    }
    
    // Re-throw as a more informative error
    throw new BadRequestException(`Booking creation failed: ${error.message}`);
  }
}

  async findAll(): Promise<Booking[]> {
    return this.bookingsRepository.find({
      relations: ['user', 'event', 'event.vendor'],
      order: { bookingDate: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user', 'event', 'event.vendor'],
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} not found`);
    }

    return booking;
  }

  async findUserBookings(userId: number): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { userId },
      relations: ['event', 'event.vendor'],
      order: { bookingDate: 'DESC' },
    });
  }

  async findEventBookings(eventId: number, userId: number, userRole: UserRole): Promise<Booking[]> {
    const event = await this.eventsService.findOne(eventId);

    // Check permissions - only admin or event owner can view event bookings
    if (userRole !== UserRole.ADMIN) {
      const userEvents = await this.eventsService.findEventsByUserId(userId);
      const userEventIds = userEvents.map(e => e.id);
      if (!userEventIds.includes(eventId)) {
        throw new ForbiddenException('You can only view bookings for your own events');
      }
    }

    return this.bookingsRepository.find({
      where: { eventId },
      relations: ['user', 'event'],
      order: { bookingDate: 'DESC' },
    });
  }

  async update(id: number, updateBookingDto: UpdateBookingDto, userId: number, userRole: UserRole): Promise<Booking> {
    const booking = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You can only update your own bookings');
    }

    // Users can only update notes, admins can update status and payment info
    if (userRole !== UserRole.ADMIN) {
      const { status, paymentId, totalAmount, ...userUpdates } = updateBookingDto;
      updateBookingDto = userUpdates;
    }

    // If updating ticket quantity, check availability
    if (updateBookingDto.ticketQuantity && updateBookingDto.ticketQuantity !== booking.ticketQuantity) {
      const event = await this.eventsService.findOne(booking.eventId);
      
      const existingBookings = await this.bookingsRepository.find({
        where: { eventId: booking.eventId, status: BookingStatus.CONFIRMED }
      });

      const bookedTickets = existingBookings
        .filter(b => b.id !== id) // Exclude current booking
        .reduce((sum, b) => sum + b.ticketQuantity, 0);

      const availableTickets = event.availableTickets - bookedTickets;

      if (updateBookingDto.ticketQuantity > availableTickets) {
        throw new BadRequestException(`Only ${availableTickets} tickets available`);
      }

      // Update total amount if admin or calculate if needed
      if (userRole === UserRole.ADMIN && !updateBookingDto.totalAmount) {
        updateBookingDto.totalAmount = Number(event.ticketPrice) * updateBookingDto.ticketQuantity;
      }
    }

    await this.bookingsRepository.update(id, updateBookingDto);
    return this.findOne(id);
  }

  async cancel(id: number, userId: number, userRole: UserRole): Promise<Booking> {
    const booking = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }

    // Check if booking can be cancelled
    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed booking');
    }

    // Check if event date allows cancellation (e.g., at least 24 hours before)
    const eventDate = new Date(booking.event.date);
    const now = new Date();
    const hoursUntilEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilEvent < 24) {
      throw new BadRequestException('Cannot cancel booking less than 24 hours before event');
    }

    await this.bookingsRepository.update(id, { status: BookingStatus.CANCELLED });
    const cancelledBooking = await this.findOne(id);

    // Send cancellation email
    try {
      const user = await this.usersService.findOne(userId);
      await this.emailService.sendBookingCancellation(
        user.email,
        user.name,
        cancelledBooking,
        booking.event
      );
    } catch (emailError) {
      console.error('Cancellation email sending failed:', emailError);
      // Don't throw error - cancellation was successful
    }

    return cancelledBooking;
  }

  async confirm(id: number): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be confirmed');
    }

    await this.bookingsRepository.update(id, { status: BookingStatus.CONFIRMED });
    const confirmedBooking = await this.findOne(id);

    // Send confirmation email
    try {
      const user = await this.usersService.findOne(booking.userId);
      await this.emailService.sendBookingConfirmation(
        user.email,
        user.name,
        confirmedBooking,
        booking.event
      );
    } catch (emailError) {
      console.error('Confirmation email sending failed:', emailError);
    }

    return confirmedBooking;
  }

  async complete(id: number): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException('Only confirmed bookings can be completed');
    }

    // Check if event has occurred
    if (new Date(booking.event.date) > new Date()) {
      throw new BadRequestException('Cannot complete booking before event date');
    }

    await this.bookingsRepository.update(id, { status: BookingStatus.COMPLETED });
    return this.findOne(id);
  }

  async remove(id: number, userId: number, userRole: UserRole): Promise<void> {
    const booking = await this.findOne(id);

    // Only admin can delete bookings, users can only cancel
    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only administrators can delete bookings');
    }

    await this.bookingsRepository.remove(booking);
  }

  async getBookingStats(userId?: number): Promise<any> {
    let whereClause = '';
    const parameters: any[] = [];

    if (userId) {
      whereClause = 'WHERE booking."userId" = $1';
      parameters.push(userId);
    }

    const query = `
      SELECT 
        COUNT(*) as total_bookings,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bookings,
        COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_bookings,
        COALESCE(SUM(CASE WHEN status IN ('confirmed', 'completed') THEN "totalAmount" ELSE 0 END), 0) as total_revenue
      FROM bookings booking
      ${whereClause}
    `;

    const result = await this.bookingsRepository.query(query, parameters);
    return result[0];
  }
}