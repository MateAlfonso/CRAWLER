import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseModule } from '../common/database.module.js';
import { Site, SiteSchema } from '../sites/schemas/site.schemas.js';
import {
  CrawledDocument,
  CrawledDocumentSchema,
} from '../snapshots/schemas/crawled-document.schema.js';
import { Snapshot, SnapshotSchema } from '../snapshots/schemas/snapshot.schema.js';
import { CrawlerService } from './crawler.service.js';

@Module({
  imports: [
    DatabaseModule,
    MongooseModule.forFeature([
      { name: Site.name, schema: SiteSchema },
      { name: Snapshot.name, schema: SnapshotSchema },
      { name: CrawledDocument.name, schema: CrawledDocumentSchema },
    ]),
  ],
  providers: [CrawlerService],
})
export class CrawlerModule {}
