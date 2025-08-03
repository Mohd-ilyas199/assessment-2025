import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './roles.guard';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // Make sure this import exists

@Module({
  imports: [
    ConfigModule, 
    PassportModule,
    UsersModule, // Import UsersModule so AuthService can inject UsersService
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '24h',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController], // Add the controller here
  providers: [AuthService, JwtStrategy, JwtAuthGuard, RolesGuard], // Add AuthService
  exports: [JwtAuthGuard, RolesGuard, JwtModule, AuthService], // Fixed the incomplete export
})
export class AuthModule {}

