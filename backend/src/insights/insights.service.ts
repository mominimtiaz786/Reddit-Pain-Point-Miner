import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IdeaInsight, IdeaInsightDocument, InsightType } from './schemas/idea-insight.schema';
import { IdeasService } from '../ideas/ideas.service';
import { LlmService } from '../llm/llm.service';
import { Idea } from '../ideas/schemas/idea.schema';

const SYSTEM_PROMPT = `You are an expert startup advisor and product strategist. Return ONLY a valid JSON object with no markdown fences, no backticks, and no text outside the JSON.`;

const PROMPTS: Record<InsightType, (idea: Idea) => string> = {
  deep_dive: (idea) => `Do a complete deep dive on this SaaS idea. Return exactly this JSON structure:
{
  "summary": "2-3 sentence executive summary",
  "customer_persona": {
    "title": "Job title or customer type",
    "description": "Who they are and what they do",
    "pain": "Their main pain point",
    "budget": "Typical monthly software budget"
  },
  "pricing_strategy": {
    "model": "subscription/freemium/usage-based",
    "recommended_price": "$X/month",
    "tiers": [
      {"name": "Starter", "price": "$X/mo", "features": ["feature 1", "feature 2"]}
    ]
  },
  "acquisition_channels": [
    {"channel": "channel name", "tactic": "specific tactic", "priority": "high"}
  ],
  "risks": [
    {"risk": "risk description", "severity": "high", "mitigation": "how to handle"}
  ]
}

Idea: ${JSON.stringify(idea)}`,

  competitors: (idea) => `Find and analyze competitors for this SaaS idea. Return exactly this JSON structure:
{
  "market_overview": "1-2 sentence overview of the competitive landscape",
  "competitors": [
    {
      "name": "Company Name",
      "description": "What they do",
      "pricing": "$X/mo starting",
      "strengths": ["strength 1", "strength 2"],
      "weaknesses": ["weakness 1", "weakness 2"],
      "url": "their-website.com"
    }
  ],
  "market_gap": "The specific gap this idea fills",
  "positioning": "How to position against competitors"
}

Idea: ${JSON.stringify(idea)}`,

  build_plan: (idea) => `Create a 30-day MVP build plan for this SaaS idea. Return exactly this JSON structure:
{
  "tech_stack": {
    "frontend": "framework",
    "backend": "framework",
    "database": "database",
    "hosting": "hosting platform",
    "reasoning": "why this stack"
  },
  "weeks": [
    {
      "week": 1,
      "theme": "Week focus area",
      "tasks": ["task 1", "task 2", "task 3"],
      "milestone": "What is working by end of week"
    }
  ],
  "first_customers": {
    "strategy": "Overall approach to first 10 paying customers",
    "channels": ["channel 1", "channel 2"],
    "week_by_week": ["Week 1 action", "Week 2 action", "Week 3 action", "Week 4 action"]
  }
}

Idea: ${JSON.stringify(idea)}`,
};

@Injectable()
export class InsightsService {
  private readonly logger = new Logger(InsightsService.name);

  constructor(
    @InjectModel(IdeaInsight.name) private readonly insightModel: Model<IdeaInsightDocument>,
    private readonly ideasService: IdeasService,
    private readonly llmService: LlmService,
  ) {}

  async getInsight(uuid: string, type: InsightType): Promise<{ content: string; cached: boolean }> {
    const idea = await this.ideasService.findByUuid(uuid);

    const cached = await this.insightModel.findOne({ ideaId: uuid, type });
    if (cached) {
      return { content: cached.rawText, cached: true };
    }

    const rawText = await this.llmService.generate(SYSTEM_PROMPT, PROMPTS[type](idea as unknown as Idea));

    // Cache asynchronously (non-blocking)
    this.insightModel
      .findOneAndUpdate({ ideaId: uuid, type }, { ideaId: uuid, type, rawText }, { upsert: true })
      .catch(err => this.logger.warn(`Failed to cache insight: ${(err as Error).message}`));

    return { content: rawText, cached: false };
  }
}
