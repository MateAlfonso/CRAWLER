import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CrawledDocument, CrawledDocumentDocument } from './schemas/crawled-document.schema.js';
import { Snapshot, SnapshotDocument } from './schemas/snapshot.schema.js';

@Injectable()
export class SnapshotsService {
  constructor(
    @InjectModel(Snapshot.name)
    private readonly snapshotModel: Model<SnapshotDocument>,
    @InjectModel(CrawledDocument.name)
    private readonly documentModel: Model<CrawledDocumentDocument>,
  ) {}

  findBySite(accountId: Types.ObjectId, siteId: string) {
    return this.snapshotModel.find({ accountId, siteId }).sort({ startedAt: -1 }).exec();
  }

  findDocuments(accountId: Types.ObjectId, snapshotId: string) {
    return this.documentModel.find({ accountId, snapshotId }).exec();
  }

  async removeBySite(siteId: Types.ObjectId) {
    await this.documentModel.deleteMany({ siteId }).exec();
    await this.snapshotModel.deleteMany({ siteId }).exec();
  }
}
