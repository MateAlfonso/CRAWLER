import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSiteDto } from './dto/create-site.dto.js';
import { UpdateSiteDto } from './dto/update-site.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SnapshotsService } from '../snapshots/snapshots.service.js';
import { Site, SiteDocument } from './schemas/site.schemas.js';

// Todo filtra por accountId: un sitio de otra cuenta se comporta como inexistente.
@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name)
    private readonly siteModel: Model<SiteDocument>,
    @Inject(SnapshotsService) private readonly snapshotsService: SnapshotsService,
  ) {}

  create(accountId: Types.ObjectId, dto: CreateSiteDto) {
    return this.siteModel.create(Object.assign({}, dto, { accountId }));
  }

  findAll(accountId: Types.ObjectId) {
    return this.siteModel.find({ accountId }).exec();
  }

  async findOne(accountId: Types.ObjectId, id: string) {
    const site = await this.siteModel.findOne({ _id: id, accountId }).exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    return site;
  }

  // El crawler es otro proceso: no se lo llama, se adelanta la próxima visita.
  async runNow(accountId: Types.ObjectId, id: string) {
    const site = await this.siteModel
      .findOneAndUpdate(
        { _id: id, accountId, active: true },
        { nextRunAt: new Date() },
        { returnDocument: 'after' },
      )
      .exec();
    if (!site) throw new NotFoundException(`Active site ${id} not found`);
    return site;
  }

  // Al editar, el sitio se vuelve a visitar enseguida con la configuración nueva.
  async update(accountId: Types.ObjectId, id: string, updateSiteDto: UpdateSiteDto) {
    const site = await this.siteModel
      .findOneAndUpdate({ _id: id, accountId }, Object.assign({}, updateSiteDto, { nextRunAt: new Date() }), { returnDocument: 'after' })
      .exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    return site;
  }

  async remove(accountId: Types.ObjectId, id: string) {
    const site = await this.siteModel.findOneAndDelete({ _id: id, accountId }).exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    await this.snapshotsService.removeBySite(site._id);
    return site;
  }
}
