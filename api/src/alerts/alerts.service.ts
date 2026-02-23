import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alert, AlertDocument, AlertType } from './schemas/alert.schema';

@Injectable()
export class AlertsService {
  constructor(
    @InjectModel(Alert.name) private readonly alertModel: Model<AlertDocument>,
  ) {}

  async createAlert(params: {
    serverId: string;
    type: AlertType;
    value: number;
    threshold: number;
  }): Promise<Alert> {
    return this.alertModel.create({
      serverId: new Types.ObjectId(params.serverId),
      type: params.type,
      value: params.value,
      threshold: params.threshold,
      resolved: false,
    });
  }

  async findAll(): Promise<Alert[]> {
    return this.alertModel.find().sort({ createdAt: -1 }).lean();
  }
}
