import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Account, AccountSchema } from '../accounts/schemas/account.schema.js';
import { DatabaseModule } from '../common/database.module.js';
import { Site, SiteSchema } from '../sites/schemas/site.schemas.js';
import {
  CrawledDocument,
  CrawledDocumentSchema,
} from '../snapshots/schemas/crawled-document.schema.js';
import { SearchController } from './search.controller.js';
import { SearchService } from './search.service.js';

@Module({
  imports: [
    DatabaseModule,
    MongooseModule.forFeature([
      { name: Account.name, schema: AccountSchema },
      { name: Site.name, schema: SiteSchema },
      { name: CrawledDocument.name, schema: CrawledDocumentSchema },
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
