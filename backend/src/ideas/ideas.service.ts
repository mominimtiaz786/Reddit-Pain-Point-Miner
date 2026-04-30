import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import slugify from 'slugify';
import { Idea, IdeaDocument } from './schemas/idea.schema';
import { LlmService } from '../llm/llm.service';
import { MineIdeasDto } from './dto/mine-ideas.dto';

const SYSTEM_PROMPT = `You are an expert SaaS and mobile app idea researcher who deeply understands Reddit communities and user pain points. You have extensive knowledge of what people complain about across hundreds of subreddits.

You MUST respond with ONLY a valid JSON array — no markdown fences, no backticks, no explanation text before or after — containing exactly 5 idea objects.

CRITICAL: All string values must use only straight double quotes. No special characters, no curly quotes, no em-dashes (use regular hyphens instead). Keep all strings short and clean.

Each object must have exactly these fields:
{
  "idea_name": "short catchy product name",
  "pain_point": "one clear sentence describing the problem",
  "sample_reddit_quote": "realistic first-person Reddit complaint under 40 words",
  "target_subreddits": ["r/example1", "r/example2"],
  "profitability_score": 82,
  "monetization_model": "SaaS subscription",
  "revenue_range": "$12-29/mo",
  "estimated_tam": "$1.8B",
  "competition": "low",
  "build_effort": "medium",
  "app_type": "SaaS",
  "mvp_features": ["feature one", "feature two", "feature three"]
}

Return exactly 5 objects. Vary competition and effort levels. Score honestly between 40-92.`;

@Injectable()
export class IdeasService {
  private readonly logger = new Logger(IdeasService.name);

  constructor(
    @InjectModel(Idea.name) private readonly ideaModel: Model<IdeaDocument>,
    @InjectQueue('ideas') private readonly ideasQueue: Queue,
    private readonly llmService: LlmService,
  ) {}

  async mineIdeas(dto: MineIdeasDto): Promise<Idea[]> {
    const raw = await this.llmService.generate(
      SYSTEM_PROMPT,
      `Find 5 profitable SaaS or mobile app ideas from Reddit pain points in this niche: "${dto.niche}". Draw on your knowledge of real subreddit complaints and frustrations in this space.`,
    );

    const ideas = this.parseIdeas(raw);

    // Save synchronously so UUIDs are immediately resolvable for insight routes
    await Promise.allSettled(ideas.map(idea => this.persistIdea(idea)));

    return ideas;
  }

  async findBySlug(slug: string): Promise<IdeaDocument> {
    const sanitized = slug.replace(/[^a-z0-9-]/g, '').slice(0, 120);
    const idea = await this.ideaModel.findOne({ slug: sanitized });
    if (!idea) throw new NotFoundException(`Idea with slug "${slug}" not found`);
    return idea;
  }

  async findByUuid(uuid: string): Promise<IdeaDocument> {
    const idea = await this.ideaModel.findOne({ uuid });
    if (!idea) throw new NotFoundException(`Idea with UUID "${uuid}" not found`);
    return idea;
  }

  async findAll(): Promise<IdeaDocument[]> {
    return this.ideaModel.find().sort({ score: -1 }).exec();
  }

  private async persistIdea(idea: Idea): Promise<void> {
    try {
      await this.ideaModel.findOneAndUpdate(
        { slug: idea.slug },
        { $setOnInsert: idea },
        { upsert: true },
      );
    } catch (err) {
      // Fallback: enqueue for retry via BullMQ
      this.ideasQueue
        .add('save-idea', idea, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } })
        .catch(qErr => this.logger.warn(`Queue fallback also failed for ${idea.slug}: ${(qErr as Error).message}`));
    }
  }

  private parseIdeas(raw: string): Idea[] {
    let text = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');
    if (start === -1 || end === -1) throw new Error('No JSON array found in LLM response');

    const jsonStr = text
      .slice(start, end + 1)
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/–|—/g, '-')
      .replace(/…/g, '...');

    const parsed: Record<string, unknown>[] = JSON.parse(jsonStr);

    return parsed.map(item => {
      const title = String(item['idea_name'] || 'Unnamed Idea');
      const slug = slugify(title, { lower: true, strict: true });
      return {
        uuid: uuidv4(),
        slug,
        title,
        painPoint: String(item['pain_point'] || ''),
        score: Number(item['profitability_score']) || 0,
        source: 'reddit',
        rawData: item,
        monetizationModel: String(item['monetization_model'] || ''),
        revenueRange: String(item['revenue_range'] || ''),
        estimatedTam: String(item['estimated_tam'] || ''),
        competition: String(item['competition'] || ''),
        buildEffort: String(item['build_effort'] || ''),
        appType: String(item['app_type'] || ''),
        mvpFeatures: Array.isArray(item['mvp_features']) ? (item['mvp_features'] as string[]) : [],
        targetSubreddits: Array.isArray(item['target_subreddits']) ? (item['target_subreddits'] as string[]) : [],
        sampleRedditQuote: String(item['sample_reddit_quote'] || ''),
      } as Idea;
    });
  }
}
