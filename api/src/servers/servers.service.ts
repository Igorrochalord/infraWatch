import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Model } from 'mongoose';
import { CreateServerDto } from './dto/create-server.dto';
import { Server, ServerDocument } from './schemas/server.schema';

@Injectable()
export class ServersService {
  private readonly offlineAfterSeconds: number;

  constructor(
    @InjectModel(Server.name) private readonly serverModel: Model<ServerDocument>,
    private readonly configService: ConfigService,
  ) {
    this.offlineAfterSeconds = Number(this.configService.get<string>('OFFLINE_AFTER_SECONDS', '30'));
  }

  async create(createServerDto: CreateServerDto): Promise<Server> {
    return this.serverModel.create({ ...createServerDto, status: 'offline' });
  }

  async findAll(): Promise<Server[]> {
    return this.serverModel.find().sort({ createdAt: -1 }).lean();
  }

  async findById(serverId: string): Promise<Server> {
    const server = await this.serverModel.findById(serverId).lean();
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    return server;
  }

  async findByApiKey(apiKey: string): Promise<Server | null> {
    return this.serverModel.findOne({ apiKey }).lean();
  }

  async touchLastSeen(serverId: string): Promise<void> {
    await this.serverModel.updateOne(
      { _id: serverId },
      {
        $set: {
          lastSeenAt: new Date(),
          status: 'online',
        },
      },
    );
  }

  async getStatus(serverId: string): Promise<{ status: 'online' | 'offline'; lastSeenAt: Date | null }> {
    const server = await this.findById(serverId);
    return {
      status: server.status,
      lastSeenAt: server.lastSeenAt,
    };
  }

  @Cron(CronExpression.EVERY_10_SECONDS)
  async markOfflineServers(): Promise<void> {
    const cutoff = new Date(Date.now() - this.offlineAfterSeconds * 1000);
    await this.serverModel.updateMany(
      {
        $or: [{ lastSeenAt: { $lt: cutoff } }, { lastSeenAt: null }],
      },
      {
        $set: { status: 'offline' },
      },
    );
  }
}
