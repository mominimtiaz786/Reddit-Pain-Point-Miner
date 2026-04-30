import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { IdeasController } from './ideas.controller';
import { IdeasService } from './ideas.service';
import { IdeasProcessor } from './ideas.processor';
import { Idea, IdeaSchema } from './schemas/idea.schema';
import { LlmModule } from '../llm/llm.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Idea.name, schema: IdeaSchema }]),
    BullModule.registerQueue({ name: 'ideas' }),
    LlmModule,
  ],
  controllers: [IdeasController],
  providers: [IdeasService, IdeasProcessor],
  exports: [IdeasService],
})
export class IdeasModule {}
