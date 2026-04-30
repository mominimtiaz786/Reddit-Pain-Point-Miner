import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';
import { IdeaInsight, IdeaInsightSchema } from './schemas/idea-insight.schema';
import { IdeasModule } from '../ideas/ideas.module';
import { LlmModule } from '../llm/llm.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: IdeaInsight.name, schema: IdeaInsightSchema }]),
    IdeasModule,
    LlmModule,
  ],
  controllers: [InsightsController],
  providers: [InsightsService],
})
export class InsightsModule {}
