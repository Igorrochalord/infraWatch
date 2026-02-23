import { Global, Module } from '@nestjs/common';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { ServersModule } from '../servers/servers.module';

@Global()
@Module({
  imports: [ServersModule],
  providers: [ApiKeyGuard],
  exports: [ApiKeyGuard],
})
export class AuthModule {}
