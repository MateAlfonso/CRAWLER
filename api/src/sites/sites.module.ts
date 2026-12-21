import { Module } from '@nestjs/common';
import { SitesService } from './sites.service.js';
import { SitesController } from './sites.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { SnapshotsModule } from '../snapshots/snapshots.module.js';
import { Site, SiteSchema } from './schemas/site.schemas.js';

@Module({
  imports: [
      MongooseModule.forFeature([
        { name: Site.name , schema: SiteSchema },
      ]),
      SnapshotsModule,
    ],
    controllers: [SitesController],
    providers: [SitesService],
})
export class SitesModule {}
