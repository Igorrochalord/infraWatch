import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MetricDocument = HydratedDocument<Metric>;

@Schema({ collection: 'metrics', timestamps: { createdAt: true, updatedAt: false } })
export class Metric {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Server', index: true })
  serverId!: Types.ObjectId;

  @Prop({ required: true })
  cpu!: number;

  @Prop({ required: true })
  memory!: number;

  @Prop({ required: true })
  disk!: number;

  @Prop({ required: true })
  networkSent!: number;

  @Prop({ required: true })
  networkRecv!: number;

  @Prop({ required: true })
  uptime!: number;

  @Prop({ required: false })
  processes?: number;

  createdAt!: Date;
}

export const MetricSchema = SchemaFactory.createForClass(Metric);
MetricSchema.index({ serverId: 1, createdAt: -1 });
