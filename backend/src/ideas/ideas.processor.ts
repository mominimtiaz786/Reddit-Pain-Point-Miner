import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Job } from 'bullmq';
import { Idea, IdeaDocument } from './schemas/idea.schema';

@Processor('ideas')
export class IdeasProcessor extends WorkerHost {
  private readonly logger = new Logger(IdeasProcessor.name);

  constructor(
    @InjectModel(Idea.name) private readonly ideaModel: Model<IdeaDocument>,
  ) {
    super();
  }

  async process(job: Job<Idea>): Promise<void> {
    const idea = job.data;
    try {
      await this.ideaModel.findOneAndUpdate(
        { slug: idea.slug },
        { $setOnInsert: idea },
        { upsert: true },
      );
      this.logger.log(`Saved idea via queue: ${idea.slug}`);
    } catch (err) {
      this.logger.error(`Queue failed to save idea ${idea.slug}: ${(err as Error).message}`);
      throw err;
    }
  }
}
