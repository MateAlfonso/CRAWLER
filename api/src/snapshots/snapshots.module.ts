import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CrawledDocument, CrawledDocumentSchema } from './schemas/crawled-document.schema.js';
import { Snapshot, SnapshotSchema } from './schemas/snapshot.schema.js';
import { SnapshotsController } from './snapshots.controller.js';
import { SnapshotsService } from './snapshots.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Snapshot.name, schema: SnapshotSchema },
      { name: CrawledDocument.name, schema: CrawledDocumentSchema },
    ]),
  ],
  controllers: [SnapshotsController],
  providers: [SnapshotsService],
  exports: [SnapshotsService],
})
export class SnapshotsModule {}
