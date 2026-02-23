import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ServerDocument = HydratedDocument<Server>;

export type ServerEnvironment = 'prod' | 'staging' | 'dev';
export type ServerStatus = 'online' | 'offline';

@Schema({ collection: 'servers', timestamps: true })
export class Server {
  @Prop({ required: true, unique: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, index: true })
  apiKey!: string;

  @Prop({ required: true })
  ip!: string;

  @Prop({ required: true, enum: ['prod', 'staging', 'dev'], default: 'dev' })
  environment!: ServerEnvironment;

  @Prop({ required: true, enum: ['online', 'offline'], default: 'offline' })
  status!: ServerStatus;

  @Prop({ type: Date, default: null })
  lastSeenAt!: Date | null;

  createdAt!: Date;
  updatedAt!: Date;
}

export const ServerSchema = SchemaFactory.createForClass(Server);
