import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { createReadStream } from 'fs';
import { PapersService } from './papers.service';
import { CreatePaperDto } from './dto/create-paper.dto';
import { UpdatePaperDto } from './dto/update-paper.dto';
import { AttestDto } from './dto/attest.dto';
import { NewVersionDto } from './dto/new-version.dto';
import { QueryPapersDto } from './dto/query-papers.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UploadsService } from '../uploads/uploads.service';
import { User } from '../../entities';

@Controller('papers')
export class PapersController {
  constructor(
    private papers: PapersService,
    private uploads: UploadsService,
  ) {}

  @Get()
  list(@Query() query: QueryPapersDto) {
    return this.papers.listPublished(query);
  }

  @Get('fields')
  fields() {
    return { items: this.papers.listFields() };
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  mine(@CurrentUser() user: User) {
    return this.papers.listMine(user.id);
  }

  @Get(':id')
  async detail(@Param('id') id: string) {
    return this.papers.getPublished(id);
  }

  @Get(':id/versions')
  versions(@Param('id') id: string) {
    return this.papers.getVersions(id);
  }

  @Get(':id/detail')
  @UseGuards(JwtAuthGuard)
  manageDetail(@Param('id') id: string, @CurrentUser() user: User) {
    return this.papers.getOwnedDetail(id, user.id);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res() res: FastifyReply) {
    const detail: any = await this.papers.getPublished(id);
    if (!detail.pdfUrl) throw new BadRequestException('No PDF available');
    const filepath = await this.uploads.getLocalPath(detail.pdfUrl);
    await this.papers.trackDownload(id);
    const filename = `${detail.title.replace(/[^a-z0-9]+/gi, ' ').trim().slice(0, 60)}.pdf`;
    res.header('Content-Disposition', `attachment; filename="${filename}"`);
    res.header('Content-Type', 'application/pdf');
    const stream = createReadStream(filepath);
    return res.send(stream);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: User, @Body() dto: CreatePaperDto) {
    return this.papers.create(user.id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: UpdatePaperDto,
  ) {
    return this.papers.update(id, user.id, dto);
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  submit(@Param('id') id: string, @CurrentUser() user: User) {
    return this.papers.submit(id, user.id);
  }

  @Post(':id/attest')
  @UseGuards(JwtAuthGuard)
  attest(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: AttestDto,
  ) {
    return this.papers.attest(id, user.id, dto);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard)
  publish(@Param('id') id: string, @CurrentUser() user: User) {
    return this.papers.publish(id, user.id);
  }

  @Post(':id/versions')
  @UseGuards(JwtAuthGuard)
  newVersion(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body() dto: NewVersionDto,
  ) {
    return this.papers.newVersion(id, user.id, dto);
  }

  @Post(':id/archive')
  @UseGuards(JwtAuthGuard)
  archive(@Param('id') id: string, @CurrentUser() user: User) {
    return this.papers.archive(id, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.papers.remove(id, user.id);
  }
}
