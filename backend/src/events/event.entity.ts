import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Vendor } from '../vendors/vendor.entity';
import { Booking } from '../bookings/booking.entity';

export enum EventStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

export enum EventCategory {
  CONCERT = 'concert',
  CONFERENCE = 'conference',
  WORKSHOP = 'workshop',
  SPORTS = 'sports',
  THEATER = 'theater',
  COMEDY = 'comedy',
  FESTIVAL = 'festival',
  NETWORKING = 'networking',
  EDUCATION = 'education',
  OTHER = 'other'
}


@Entity('events')
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column()
  location: string;

  @Column('int')
  availableTickets: number;

  @Column()
  vendorId: number;

  @Column('decimal', { precision: 10, scale: 2 })
  ticketPrice: number;

  @Column({
    type: 'enum',
    enum: EventStatus,
    default: EventStatus.PENDING
  })
  status: EventStatus;

  @Column({ nullable: true })
  imageUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

@Column({
  type: 'enum',
  enum: EventCategory,
  default: EventCategory.OTHER
})
category: EventCategory;


  @Column('timestamp')
  date: Date;

  @ManyToOne(() => Vendor, vendor => vendor.events)
  @JoinColumn({ name: 'vendorId' })
  vendor: Vendor;

  @OneToMany(() => Booking, booking => booking.event)
  bookings: Booking[];
}
