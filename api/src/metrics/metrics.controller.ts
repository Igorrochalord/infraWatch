import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { IngestMetricDto } from './dto/ingest-metric.dto';
import { MetricsService } from './metrics.service';

@Controller()
@UseGuards(ThrottlerGuard)
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Post('metrics/ingest')
  @UseGuards(ApiKeyGuard)
  ingest(
    @Req() request: Request & { serverId?: string },
    @Body() ingestMetricDto: IngestMetricDto,
  ) {
    return this.metricsService.ingest(String(request.serverId), ingestMetricDto);
  }

  @Get('servers/:id/metrics')
  findByServer(
    @Param('id') id: string,
    @Query('range') range = '1h',
  ) {
    return this.metricsService.findByServer(id, range);
  }
}
