import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Account, AccountDocument } from '../accounts/schemas/account.schema.js';
import { Site, SiteDocument } from '../sites/schemas/site.schemas.js';
import {
  CrawledDocument,
  CrawledDocumentDocument,
} from '../snapshots/schemas/crawled-document.schema.js';

const MAX_RESULTS = 100;

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Account.name) private readonly accountModel: Model<AccountDocument>,
    @InjectModel(Site.name) private readonly siteModel: Model<SiteDocument>,
    @InjectModel(CrawledDocument.name)
    private readonly documentModel: Model<CrawledDocumentDocument>,
  ) {}

  async search(apiKey: string | undefined, words: string[]) {
    const account = apiKey ? await this.accountModel.findOne({ apiKey }).exec() : null;
    if (!account) throw new UnauthorizedException('Invalid API key');

    // Solo la última foto de cada sitio: si no, la misma página saldría repetida.
    const snapshotIds = await this.siteModel
      .distinct('lastSnapshotId', { accountId: account._id })
      .exec();

    const documents = await this.documentModel
      .find({
        accountId: account._id,
        snapshotId: { $in: snapshotIds },
        $text: { $search: toTextSearch(words) },
      })
      .sort({ score: { $meta: 'textScore' } })
      .limit(MAX_RESULTS)
      .exec();
    return documents.map(document => document.data);
  }
}

// $text busca documentos con *alguna* de las palabras; entre comillas, cada una
// pasa a ser obligatoria.
export function toTextSearch(words: string[]) {
  return words.map(word => `"${word}"`).join(' ');
}
