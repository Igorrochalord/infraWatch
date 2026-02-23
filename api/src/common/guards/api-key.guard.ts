import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { ServersService } from '../../servers/servers.service';

interface IngestRequestBody {
  apiKey?: string;
  hostname?: string;
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly serversService: ServersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { serverId?: string }>();
    const body = (request.body ?? {}) as IngestRequestBody;

    const headerApiKey = request.headers['x-api-key'];
    const keyFromHeader = Array.isArray(headerApiKey) ? headerApiKey[0] : headerApiKey;
    const apiKey = keyFromHeader ?? body.apiKey;

    if (!apiKey || typeof apiKey !== 'string') {
      throw new UnauthorizedException('Missing API key');
    }

    const server = await this.serversService.findByApiKey(apiKey);
    if (!server) {
      throw new UnauthorizedException('Invalid API key');
    }

    if (body.hostname && body.hostname !== server.name) {
      throw new UnauthorizedException('Hostname does not match server key');
    }

    request.serverId = String((server as unknown as { _id: unknown })._id);
    return true;
  }
}
