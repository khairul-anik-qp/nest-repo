import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { type Env, validate } from './config/env.validation.js';

TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (c: ConfigService<Env, true>) => ({
    type: 'postgres',
    host: c.get('DB_HOST', { infer: true }),
    port: c.get('DB_PORT', { infer: true }),
    username: c.get('DB_USER', { infer: true }),
    password: c.get('DB_PASSWORD', { infer: true }),
    database: c.get('DB_NAME', { infer: true }),
    autoLoadEntities: true,
    synchronize: c.get('NODE_ENV', {infer: true}) !== 'production',
  })
})

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true, validate})],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
