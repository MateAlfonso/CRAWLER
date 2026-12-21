import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AccountsModule } from './accounts/accounts.module.js';
import { DatabaseModule } from './common/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { SnapshotsModule } from './snapshots/snapshots.module.js';
import { SitesModule } from './sites/sites.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    AccountsModule,
    SitesModule,
    SnapshotsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
