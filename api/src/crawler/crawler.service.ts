import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Site, SiteDocument } from '../sites/schemas/site.schemas.js';
import {
  CrawledDocument,
  CrawledDocumentDocument,
} from '../snapshots/schemas/crawled-document.schema.js';
import { Snapshot, SnapshotDocument } from '../snapshots/schemas/snapshot.schema.js';
import { crawl, errorMessage } from './crawl.js';

const HOUR_MS = 60 * 60 * 1000;
// Una corrida viva avisa en cada página, y ninguna página tarda tanto.
const STALE_MS = 60_000;

@Injectable()
export class CrawlerService {
  private readonly logger = new Logger(CrawlerService.name);

  constructor(
    @InjectModel(Site.name) private readonly siteModel: Model<SiteDocument>,
    @InjectModel(Snapshot.name) private readonly snapshotModel: Model<SnapshotDocument>,
    @InjectModel(CrawledDocument.name)
    private readonly documentModel: Model<CrawledDocumentDocument>,
  ) {}

  // Procesa todos los sitios que ya están para visitar.
  async runDueSites() {
    await this.failStaleSnapshots();
    let site: SiteDocument | null;
    while ((site = await this.claimNextSite())) await this.runSite(site);
  }

  // Elegir el sitio y agendar su próxima visita es una sola operación atómica:
  // con varias réplicas del crawler, cada visita la toma una sola.
  private claimNextSite() {
    return this.siteModel
      .findOneAndUpdate(
        // `$not $gt` y no `$lte`: incluye los sitios que todavía no tienen fecha.
        { active: true, nextRunAt: { $not: { $gt: new Date() } } },
        [{ $set: { nextRunAt: { $add: ['$$NOW', { $multiply: ['$frequency', HOUR_MS] }] } } }],
        { sort: { nextRunAt: 1 }, returnDocument: 'after', updatePipeline: true },
      )
      .exec();
  }

  private async runSite(site: SiteDocument) {
    this.logger.log(`Crawleando ${site.url}`);
    const snapshot = await this.snapshotModel.create({
      siteId: site._id,
      accountId: site.accountId,
      startedAt: new Date(),
      lastActivityAt: new Date(),
    });

    try {
      const { pagesVisited, documents, errors, limitReached } = await crawl(site, progress =>
        // Para que la web muestre el avance y se note si el proceso se cayó.
        this.snapshotModel.updateOne(
          { _id: snapshot._id },
          {
            pagesVisited: progress.pagesVisited,
            documentCount: progress.documents.length,
            lastActivityAt: new Date(),
          },
        ),
      );
      await this.documentModel.insertMany(
        documents.map(document => ({
          ...document,
          snapshotId: snapshot._id,
          siteId: site._id,
          accountId: site.accountId,
        })),
      );
      snapshot.set({
        status: 'done',
        pagesVisited,
        documentCount: documents.length,
        pageErrors: errors,
        limitReached,
      });
    } catch (error) {
      snapshot.set({ status: 'failed', error: errorMessage(error) });
    }

    snapshot.finishedAt = new Date();
    await snapshot.save();
    // Recién ahora la búsqueda pasa a usar esta foto. Si falló, sigue la anterior.
    if (snapshot.status === 'done') {
      await this.siteModel.updateOne({ _id: site._id }, { lastSnapshotId: snapshot._id }).exec();
    }
    this.logger.log(`${site.url}: ${snapshot.status}, ${snapshot.documentCount} documentos`);
  }

  // Si el proceso se cae a mitad de una corrida, su foto quedaría en "running".
  private async failStaleSnapshots() {
    await this.snapshotModel
      .updateMany(
        { status: 'running', lastActivityAt: { $not: { $gt: new Date(Date.now() - STALE_MS) } } },
        { status: 'failed', error: 'La corrida se interrumpió: el crawler se reinició', finishedAt: new Date() },
      )
      .exec();
  }
}
