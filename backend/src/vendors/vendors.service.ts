import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vendor } from './vendor.entity';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { UserRole } from '../users/users.entity';

@Injectable()
export class VendorsService {
  constructor(
    @InjectRepository(Vendor)
    private vendorsRepository: Repository<Vendor>,
  ) {}

  async create(createVendorDto: CreateVendorDto, userId: number): Promise<Vendor> {
    const existingVendor = await this.vendorsRepository.findOne({
      where: { userId }
    });

    if (existingVendor) {
      throw new ConflictException('User already has a vendor profile');
    }

    const vendor = this.vendorsRepository.create({
      ...createVendorDto,
      userId,
    });

    return this.vendorsRepository.save(vendor);
  }

  async findAll(approved?: boolean): Promise<Vendor[]> {
    const where = approved !== undefined ? { isApproved: approved } : {};
    
    return this.vendorsRepository.find({
      where,
      relations: ['user', 'events'],
    });
  }

  async findOne(id: number): Promise<Vendor> {
    const vendor = await this.vendorsRepository.findOne({
      where: { id },
      relations: ['user', 'events'],
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with ID ${id} not found`);
    }

    return vendor;
  }

  async findByUserId(userId: number): Promise<Vendor> {
    const vendor = await this.vendorsRepository.findOne({
      where: { userId },
      relations: ['user', 'events'],
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor profile not found for user`);
    }

    return vendor;
  }

  async update(id: number, updateVendorDto: UpdateVendorDto, userId: number, userRole: UserRole): Promise<Vendor> {
    const vendor = await this.findOne(id);

    // Check if user can update this vendor
    if (userRole !== UserRole.ADMIN && vendor.userId !== userId) {
      throw new ForbiddenException('You can only update your own vendor profile');
    }

    // Only admin can approve/disapprove vendors
    if (updateVendorDto.isApproved !== undefined && userRole !== UserRole.ADMIN) {
      delete updateVendorDto.isApproved;
    }

    await this.vendorsRepository.update(id, updateVendorDto);
    return this.findOne(id);
  }

  async remove(id: number, userId: number, userRole: UserRole): Promise<void> {
    const vendor = await this.findOne(id);

    // Check if user can delete this vendor
    if (userRole !== UserRole.ADMIN && vendor.userId !== userId) {
      throw new ForbiddenException('You can only delete your own vendor profile');
    }

    await this.vendorsRepository.remove(vendor);
  }

  async approve(id: number): Promise<Vendor> {
    const vendor = await this.findOne(id);
    vendor.isApproved = true;
    return this.vendorsRepository.save(vendor);
  }

  async reject(id: number): Promise<Vendor> {
    const vendor = await this.findOne(id);
    vendor.isApproved = false;
    return this.vendorsRepository.save(vendor);
  }
}