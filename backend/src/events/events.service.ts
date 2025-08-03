import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Event, EventStatus } from './event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { SearchEventsDto } from './dto/search-events.dto';
import { UserRole } from '../users/users.entity';
import { VendorsService } from '../vendors/vendors.service';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    private vendorsService: VendorsService,
  ) {}

  async create(createEventDto: CreateEventDto, userId: number): Promise<Event> {
    const vendor = await this.vendorsService.findByUserId(userId);
    
    if (!vendor.isApproved) {
      throw new ForbiddenException('Vendor must be approved to create events');
    }

    const eventDate = new Date(createEventDto.date);
    if (eventDate < new Date()) {
      throw new BadRequestException('Event date cannot be in the past');
    }

    const event = this.eventsRepository.create({
      ...createEventDto,
      vendorId: vendor.id,
      date: eventDate,
    });

    return this.eventsRepository.save(event);
  }

  async findAll(searchDto?: SearchEventsDto): Promise<Event[]> {
    const query = this.eventsRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.vendor', 'vendor')
      .leftJoinAndSelect('vendor.user', 'user')
      .leftJoinAndSelect('event.bookings', 'bookings');

    if (searchDto) {
      if (searchDto.title) {
        query.andWhere('event.title ILIKE :title', { title: `%${searchDto.title}%` });
      }
      if (searchDto.location) {
        query.andWhere('event.location ILIKE :location', { location: `%${searchDto.location}%` });
      }
      if (searchDto.category) {
        query.andWhere('event.category = :category', { category: searchDto.category });
      }
      if (searchDto.status) {
        query.andWhere('event.status = :status', { status: searchDto.status });
      }
      if (searchDto.vendorName) {
        query.andWhere('vendor.vendorName ILIKE :vendorName', { vendorName: `%${searchDto.vendorName}%` });
      }
      if (searchDto.startDate && searchDto.endDate) {
        query.andWhere('event.date BETWEEN :startDate AND :endDate', {
          startDate: searchDto.startDate,
          endDate: searchDto.endDate,
        });
      } else if (searchDto.startDate) {
        query.andWhere('event.date >= :startDate', { startDate: searchDto.startDate });
      } else if (searchDto.endDate) {
        query.andWhere('event.date <= :endDate', { endDate: searchDto.endDate });
      }
    }

    return query.orderBy('event.date', 'ASC').getMany();
  }

  async findPublicEvents(searchDto?: SearchEventsDto): Promise<Event[]> {
    const updatedSearchDto = { ...searchDto, status: EventStatus.APPROVED };
    return this.findAll(updatedSearchDto);
  }

  async findOne(id: number): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['vendor', 'vendor.user', 'bookings', 'bookings.user'],
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event;
  }

  async findVendorEvents(vendorId: number): Promise<Event[]> {
    return this.eventsRepository.find({
      where: { vendorId },
      relations: ['vendor', 'bookings'],
      order: { date: 'ASC' },
    });
  }

  async findEventsByUserId(userId: number): Promise<Event[]> {
    const vendor = await this.vendorsService.findByUserId(userId);
    return this.findVendorEvents(vendor.id);
  }

 async update(id: number, updateEventDto: UpdateEventDto, userId: number, userRole: UserRole): Promise<Event> {
  try {
    const event = await this.findOne(id);

    if (userRole !== UserRole.ADMIN) {
      const vendor = await this.vendorsService.findByUserId(userId);
      if (event.vendorId !== vendor.id) {
        throw new ForbiddenException('You can only update your own events');
      }
      // Vendors cannot change status
      delete updateEventDto.status;
    }

    if (updateEventDto.date) {
      const eventDate = new Date(updateEventDto.date);
      if (eventDate < new Date()) {
        throw new BadRequestException('Event date cannot be in the past');
      }
      updateEventDto.date = eventDate.toISOString();
    }

    await this.eventsRepository.update(id, updateEventDto);
    return this.findOne(id);
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
}


  async remove(id: number, userId: number, userRole: UserRole): Promise<void> {
    const event = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN) {
      const vendor = await this.vendorsService.findByUserId(userId);
      if (event.vendorId !== vendor.id) {
        throw new ForbiddenException('You can only delete your own events');
      }
    }

    // Check if event has bookings
    if (event.bookings && event.bookings.length > 0) {
      throw new BadRequestException('Cannot delete event with existing bookings');
    }

    await this.eventsRepository.remove(event);
  }

  async approveEvent(id: number): Promise<Event> {
    const event = await this.findOne(id);
    event.status = EventStatus.APPROVED;
    return this.eventsRepository.save(event);
  }

  async rejectEvent(id: number): Promise<Event> {
    const event = await this.findOne(id);
    event.status = EventStatus.REJECTED;
    return this.eventsRepository.save(event);
  }

  async cancelEvent(id: number, userId: number, userRole: UserRole): Promise<Event> {
    const event = await this.findOne(id);

    // Check permissions
    if (userRole !== UserRole.ADMIN) {
      const vendor = await this.vendorsService.findByUserId(userId);
      if (event.vendorId !== vendor.id) {
        throw new ForbiddenException('You can only cancel your own events');
      }
    }

    event.status = EventStatus.CANCELLED;
    return this.eventsRepository.save(event);
  }

  async getFeaturedEvents(limit = 6): Promise<Event[]> {
    return this.eventsRepository.find({
      where: { status: EventStatus.APPROVED },
      relations: ['vendor'],
      order: { date: 'ASC' },
      take: limit,
    });
  }
}