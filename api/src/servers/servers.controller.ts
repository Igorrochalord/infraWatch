import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateServerDto } from './dto/create-server.dto';
import { ServersService } from './servers.service';

@Controller('servers')
export class ServersController {
  constructor(private readonly serversService: ServersService) {}

  @Post()
  create(@Body() createServerDto: CreateServerDto) {
    return this.serversService.create(createServerDto);
  }

  @Get()
  findAll() {
    return this.serversService.findAll();
  }

  @Get(':id/status')
  getStatus(@Param('id') id: string) {
    return this.serversService.getStatus(id);
  }
}
