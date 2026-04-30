export interface Idea {
  uuid: string;
  slug: string;
  title: string;
  painPoint: string;
  score: number;
  source: string;
  monetizationModel: string;
  revenueRange: string;
  estimatedTam: string;
  competition: string;
  buildEffort: string;
  appType: string;
  mvpFeatures?: string[];
  targetSubreddits?: string[];
  sampleRedditQuote?: string;
  createdAt?: string;
}
