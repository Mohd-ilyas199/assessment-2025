import { 
  Injectable, 
  ExecutionContext, 
  UnauthorizedException, 
  Logger 
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    this.logger.debug(`Authorization header: ${request.headers.authorization}`);
    
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      this.logger.error(`Authentication failed: ${err?.message || info?.message || 'Unknown error'}`);
      throw err || new UnauthorizedException('Invalid token');
    }
    
    this.logger.debug(`User authenticated:`, user);
    return user;
  }
}