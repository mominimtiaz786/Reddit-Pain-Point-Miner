export interface InsightResponse {
  content: string;
  cached: boolean;
}

export interface PricingTier {
  name: string;
  price: string;
  features: string[];
}

export interface DeepDiveContent {
  summary?: string;
  customer_persona?: {
    title?: string;
    description?: string;
    pain?: string;
    budget?: string;
  };
  pricing_strategy?: {
    model?: string;
    recommended_price?: string;
    tiers?: PricingTier[];
  };
  acquisition_channels?: Array<{
    channel: string;
    tactic: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  risks?: Array<{
    risk: string;
    severity: 'high' | 'medium' | 'low';
    mitigation: string;
  }>;
}

export interface Competitor {
  name: string;
  description: string;
  pricing: string;
  strengths: string[];
  weaknesses: string[];
  url: string;
}

export interface CompetitorsContent {
  market_overview?: string;
  competitors?: Competitor[];
  market_gap?: string;
  positioning?: string;
}

export interface BuildPlanContent {
  tech_stack?: {
    frontend?: string;
    backend?: string;
    database?: string;
    hosting?: string;
    reasoning?: string;
  };
  weeks?: Array<{
    week: number;
    theme: string;
    tasks: string[];
    milestone: string;
  }>;
  first_customers?: {
    strategy?: string;
    channels?: string[];
    week_by_week?: string[];
  };
}
