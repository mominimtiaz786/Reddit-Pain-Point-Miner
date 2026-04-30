import { Controller, Get, Param } from '@nestjs/common';
import { InsightsService } from './insights.service';

@Controller('ideas')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get(':uuid/deep-dive')
  deepDive(@Param('uuid') uuid: string) {
    return this.insightsService.getInsight(uuid, 'deep_dive');
  }

  @Get(':uuid/competitors')
  competitors(@Param('uuid') uuid: string) {
    return this.insightsService.getInsight(uuid, 'competitors');
  }

  @Get(':uuid/build-plan')
  buildPlan(@Param('uuid') uuid: string) {
    return this.insightsService.getInsight(uuid, 'build_plan');
  }
}
