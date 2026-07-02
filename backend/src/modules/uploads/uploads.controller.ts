import {
  Controller,
  Post,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const PDF_MIMES = ['application/pdf'];
const SOURCE_MIMES = [
  'application/zip',
  'application/x-zip-compressed',
  'application/x-tar',
  'application/gzip',
  'text/plain',
  'application/x-tex',
  'application/vnd.openxmlformats-officedocument',
];

@Controller('uploads')
export class UploadsController {
  constructor(private uploads: UploadsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('pdf')
  async uploadPdf(@Req() req: FastifyRequest) {
    const file = await req.file();
    if (!file) throw new BadRequestException('No file uploaded');
    this.uploads.validateMime(file.mimetype, PDF_MIMES);
    const buf = await file.toBuffer();
    const url = await this.uploads.saveBuffer(buf, 'pdf', 'paper');
    return { url, size: buf.length, mime: file.mimetype };
  }

  @UseGuards(JwtAuthGuard)
  @Post('source')
  async uploadSource(@Req() req: FastifyRequest) {
    const file = await req.file();
    if (!file) throw new BadRequestException('No file uploaded');
    this.uploads.validateMime(file.mimetype, SOURCE_MIMES);
    const ext = (file.filename?.split('.').pop() || 'bin').toLowerCase();
    const buf = await file.toBuffer();
    const url = await this.uploads.saveBuffer(buf, ext, 'source');
    return { url, size: buf.length, mime: file.mimetype };
  }

  @UseGuards(JwtAuthGuard)
  @Post('avatar')
  async uploadAvatar(@Req() req: FastifyRequest) {
    const file = await req.file();
    if (!file) throw new BadRequestException('No file uploaded');
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    this.uploads.validateMime(file.mimetype, allowed);
    const ext = (file.filename?.split('.').pop() || 'png').toLowerCase();
    const buf = await file.toBuffer();
    const url = await this.uploads.saveBuffer(buf, ext, 'avatar');
    return { url, size: buf.length };
  }
}
