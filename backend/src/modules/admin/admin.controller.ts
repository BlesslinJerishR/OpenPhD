import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get('stats')
  stats() {
    return this.admin.stats();
  }

  @Get('users')
  users(@Query('page') page = '1', @Query('limit') limit = '20', @Query('q') q?: string) {
    return this.admin.listUsers(Number(page), Number(limit), q);
  }

  @Get('papers')
  papers(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('status') status?: string,
    @Query('q') q?: string,
  ) {
    return this.admin.listPapers(Number(page), Number(limit), status, q);
  }

  @Get('attestations')
  attestations(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.admin.listAttestations(Number(page), Number(limit));
  }

  @Patch('users/:id/role')
  setRole(@Param('id') id: string, @Body('role') role: UserRole) {
    return this.admin.setUserRole(id, role);
  }

  @Patch('users/:id/active')
  setActive(@Param('id') id: string, @Body('active') active: boolean) {
    return this.admin.setUserActive(id, active);
  }

  @Post('papers/:id/feature')
  feature(@Param('id') id: string, @Body('featured') featured: boolean) {
    return this.admin.featurePaper(id, featured);
  }

  @Post('papers/:id/archive')
  archive(@Param('id') id: string) {
    return this.admin.adminArchive(id);
  }
}
