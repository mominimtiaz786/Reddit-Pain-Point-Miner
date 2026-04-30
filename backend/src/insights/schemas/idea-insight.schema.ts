import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type IdeaInsightDocument = IdeaInsight & Document;
export type InsightType = 'deep_dive' | 'competitors' | 'build_plan';

@Schema({ timestamps: true })
export class IdeaInsight {
  @Prop({ required: true, index: true }) ideaId: string;
  @Prop({ required: true, enum: ['deep_dive', 'competitors', 'build_plan'] }) type: InsightType;
  @Prop() rawText: string;
}

export const IdeaInsightSchema = SchemaFactory.createForClass(IdeaInsight);
IdeaInsightSchema.index({ ideaId: 1, type: 1 }, { unique: true });
