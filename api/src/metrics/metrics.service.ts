import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AlertsService } from '../alerts/alerts.service';
import { MetricsGateway } from '../realtime/metrics.gateway';
import { ServersService } from '../servers/servers.service';
import { IngestMetricDto } from './dto/ingest-metric.dto';
import { Metric, MetricDocument } from './schemas/metric.schema';

@Injectable()
export class MetricsService {
  private readonly cpuThreshold: number;
  private readonly memoryThreshold: number;

  constructor(
    @InjectModel(Metric.name) private readonly metricModel: Model<MetricDocument>,
    private readonly serversService: ServersService,
    private readonly alertsService: AlertsService,
    private readonly metricsGateway: MetricsGateway,
    private readonly configService: ConfigService,
  ) {
    this.cpuThreshold = Number(this.configService.get<string>('CPU_ALERT_THRESHOLD', '85'));
    this.memoryThreshold = Number(this.configService.get<string>('MEMORY_ALERT_THRESHOLD', '90'));
  }

  async ingest(serverId: string, dto: IngestMetricDto): Promise<Metric> {
    const metric = await this.metricModel.create({
      serverId: new Types.ObjectId(serverId),
      cpu: dto.cpu,
      memory: dto.memory,
      disk: dto.disk,
      networkSent: dto.network.sent,
      networkRecv: dto.network.recv,
      uptime: dto.uptime,
      processes: dto.processes,
    });

    await this.serversService.touchLastSeen(serverId);

    if (dto.cpu > this.cpuThreshold) {
      const alert = await this.alertsService.createAlert({
        serverId,
        type: 'CPU_HIGH',
        value: dto.cpu,
        threshold: this.cpuThreshold,
      });
      this.metricsGateway.publishAlert({
        serverId,
        type: alert.type,
        value: alert.value,
        threshold: alert.threshold,
        createdAt: alert.createdAt,
      });
    }

    if (dto.memory > this.memoryThreshold) {
      const alert = await this.alertsService.createAlert({
        serverId,
        type: 'MEMORY_HIGH',
        value: dto.memory,
        threshold: this.memoryThreshold,
      });
      this.metricsGateway.publishAlert({
        serverId,
        type: alert.type,
        value: alert.value,
        threshold: alert.threshold,
        createdAt: alert.createdAt,
      });
    }

    this.metricsGateway.publishMetric({
      serverId,
      cpu: metric.cpu,
      memory: metric.memory,
      disk: metric.disk,
      networkSent: metric.networkSent,
      networkRecv: metric.networkRecv,
      uptime: metric.uptime,
      processes: metric.processes,
      createdAt: metric.createdAt,
    });

    return metric;
  }

  async findByServer(serverId: string, range = '1h'): Promise<Metric[]> {
    const fromDate = new Date(Date.now() - this.parseRange(range));
    return this.metricModel
      .find({ serverId: new Types.ObjectId(serverId), createdAt: { $gte: fromDate } })
      .sort({ createdAt: -1 })
      .lean();
  }

  private parseRange(range: string): number {
    const normalized = range.trim().toLowerCase();
    if (normalized.endsWith('m')) {
      return Number(normalized.slice(0, -1)) * 60 * 1000;
    }
    if (normalized.endsWith('h')) {
      return Number(normalized.slice(0, -1)) * 60 * 60 * 1000;
    }
    if (normalized.endsWith('d')) {
      return Number(normalized.slice(0, -1)) * 24 * 60 * 60 * 1000;
    }
    return 60 * 60 * 1000;
  }
}
