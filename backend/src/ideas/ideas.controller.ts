import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { IdeasService } from './ideas.service';
import { MineIdeasDto } from './dto/mine-ideas.dto';

@Controller('ideas')
export class IdeasController {
  constructor(private readonly ideasService: IdeasService) {}

  @Post('mine')
  mine(@Body() dto: MineIdeasDto) {
    return this.ideasService.mineIdeas(dto);
  }

  @Get()
  findAll() {
    return this.ideasService.findAll();
  }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.ideasService.findBySlug(slug);
  }

  @Get(':uuid')
  findByUuid(@Param('uuid') uuid: string) {
    return this.ideasService.findByUuid(uuid);
  }
}
