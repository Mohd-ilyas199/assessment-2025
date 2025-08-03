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
} from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/users.entity';

@Controller('vendors')
@UseGuards(JwtAuthGuard)
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post()
  create(@Body() createVendorDto: CreateVendorDto, @Request() req) {
    return this.vendorsService.create(createVendorDto, req.user.userId);
  }

  @Get()
  findAll(@Query('approved') approved?: string) {
    const approvedFilter = approved === 'true' ? true : approved === 'false' ? false : undefined;
    return this.vendorsService.findAll(approvedFilter);
  }

  @Get('my-profile')
  getMyProfile(@Request() req) {
    return this.vendorsService.findByUserId(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.vendorsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateVendorDto: UpdateVendorDto,
    @Request() req
  ) {
    return this.vendorsService.update(id, updateVendorDto, req.user.userId, req.user.role);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.vendorsService.remove(id, req.user.userId, req.user.role);
  }

  @Patch(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  approve(@Param('id', ParseIntPipe) id: number) {
    return this.vendorsService.approve(id);
  }

  @Patch(':id/reject')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.vendorsService.reject(id);
  }
}