import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AlertDocument = HydratedDocument<Alert>;

export type AlertType = 'CPU_HIGH' | 'MEMORY_HIGH';

@Schema({ collection: 'alerts', timestamps: { createdAt: true, updatedAt: false } })
export class Alert {
  @Prop({ type: Types.ObjectId, required: true, ref: 'Server', index: true })
  serverId!: Types.ObjectId;

  @Prop({ required: true, enum: ['CPU_HIGH', 'MEMORY_HIGH'] })
  type!: AlertType;

  @Prop({ required: true })
  value!: number;

  @Prop({ required: true })
  threshold!: number;

  @Prop({ required: true, default: false })
  resolved!: boolean;

  createdAt!: Date;
}

export const AlertSchema = SchemaFactory.createForClass(Alert);
AlertSchema.index({ serverId: 1, createdAt: -1 });
