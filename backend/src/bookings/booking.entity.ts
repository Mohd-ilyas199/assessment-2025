import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/users.entity';
import { Event } from '../events/event.entity';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed'
}

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'bookingDate', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  bookingDate: Date;

  @Column({ name: 'userId' })
  userId: number;

  @Column({ name: 'eventId' })
  eventId: number;

  @Column({ name: 'ticketQuantity', type: 'int4', default: 1 })
  ticketQuantity: number;

  @Column({ name: 'totalAmount', type: 'numeric', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({
    name: 'status',
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
    enumName: 'bookings_status_enum'
  })
  status: BookingStatus;

  @Column({ name: 'paymentId', type: 'varchar', nullable: true })
  paymentId: string;

  @Column({ name: 'notes', type: 'varchar', nullable: true })
  notes: string;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => User, user => user.bookings)
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Event, event => event.bookings)
  @JoinColumn({ name: 'eventId' })
  event: Event;
}