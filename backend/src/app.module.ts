import * as net from 'net';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { IdeasModule } from './ideas/ideas.module';
import { InsightsModule } from './insights/insights.module';
import configuration from './config/configuration';

function isPortOpen(port: number, host: string): Promise<boolean> {
  return new Promise(resolve => {
    const socket = new net.Socket();
    socket.setTimeout(1500);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('error', () => { socket.destroy(); resolve(false); });
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.connect(port, host);
  });
}

async function resolveMongoUri(configuredUri: string): Promise<string> {
  if (process.env.NODE_ENV === 'production') return configuredUri;

  const url = new URL(configuredUri);
  const mongoAvailable = await isPortOpen(Number(url.port) || 27017, url.hostname);

  if (!mongoAvailable) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri = `${mongod.getUri()}reddit-miner`;
    console.log('\x1b[33m[DB] Local MongoDB not found — using in-memory MongoDB (data resets on restart)\x1b[0m');
    return uri;
  }

  return configuredUri;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    MongooseModule.forRootAsync({
      useFactory: async (cs: ConfigService) => ({
        uri: await resolveMongoUri(cs.get<string>('mongodbUri')!),
      }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      useFactory: (cs: ConfigService) => ({
        connection: {
          host: cs.get<string>('redis.host'),
          port: cs.get<number>('redis.port'),
        },
      }),
      inject: [ConfigService],
    }),
    IdeasModule,
    InsightsModule,
  ],
})
export class AppModule {}
