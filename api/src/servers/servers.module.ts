import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ServersController } from './servers.controller';
import { Server, ServerSchema } from './schemas/server.schema';
import { ServersService } from './servers.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Server.name, schema: ServerSchema }])],
  controllers: [ServersController],
  providers: [ServersService],
  exports: [ServersService, MongooseModule],
})
export class ServersModule {}
