import { Module } from '@nestjs/common';
import { SitesService } from './sites.service.js';
import { SitesController } from './sites.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Site, SiteSchema } from './schemas/site.schemas.js';

@Module({
  imports: [
      MongooseModule.forFeature([
        { name: Site.name , schema: SiteSchema },
      ]),
    ],
    controllers: [SitesController],
    providers: [SitesService],
})
export class SitesModule {}
