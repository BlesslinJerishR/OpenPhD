import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Paper, PaperVersion, PaperAttestation } from '../../entities';
import { PapersService } from './papers.service';
import { PapersController } from './papers.controller';
import { AuthModule } from '../auth/auth.module';
import { UploadsModule } from '../uploads/uploads.module';
import { CacheModule } from '../../common/cache/cache.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Paper, PaperVersion, PaperAttestation]),
    AuthModule,
    UploadsModule,
    CacheModule,
  ],
  controllers: [PapersController],
  providers: [PapersService],
  exports: [PapersService],
})
export class PapersModule {}
