import {
  Injectable,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';

@Injectable()
export class DatabaseService implements OnApplicationShutdown, OnModuleInit {
  private isConnected = false;
  async onModuleInit() {
    this.isConnected = true;
    console.log('Database connected!');
  }

  async onApplicationShutdown(signal?: string) {
    this.isConnected = false;
    console.log(`Database disconnected due to app shutdown. Signal: ${signal}`);
  }
  getStatus() {
    return this.isConnected ? 'Connected' : 'Disconnected';
  }
}
