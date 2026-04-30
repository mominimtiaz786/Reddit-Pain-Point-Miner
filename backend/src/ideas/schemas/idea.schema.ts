import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type IdeaDocument = Idea & Document;

@Schema({ timestamps: true })
export class Idea {
  @Prop({ required: true, unique: true }) uuid: string;
  @Prop({ required: true, unique: true, index: true }) slug: string;
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) painPoint: string;
  @Prop({ required: true }) score: number;
  @Prop({ default: 'reddit' }) source: string;
  @Prop({ type: Object }) rawData: Record<string, unknown>;
  @Prop() monetizationModel: string;
  @Prop() revenueRange: string;
  @Prop() estimatedTam: string;
  @Prop() competition: string;
  @Prop() buildEffort: string;
  @Prop() appType: string;
  @Prop([String]) mvpFeatures: string[];
  @Prop([String]) targetSubreddits: string[];
  @Prop() sampleRedditQuote: string;
}

export const IdeaSchema = SchemaFactory.createForClass(Idea);
