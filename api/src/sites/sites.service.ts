import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSiteDto } from './dto/create-site.dto.js';
import { UpdateSiteDto } from './dto/update-site.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Site, SiteDocument } from './schemas/site.schemas.js';

@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Site.name)
    private readonly siteModel: Model<SiteDocument>
  ) {}
  
  create(dto: CreateSiteDto) {
    return this.siteModel.create(dto);
  }

  // 
  findAll(accountId?: string) {
    const query = accountId ? { accountId } : {};
    return this.siteModel.find(query).exec();
  }

  async findOne(id: string) {
    const site = await this.siteModel.findById(id).exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    return site;
  }

  async update(id: string, updateSiteDto: UpdateSiteDto) {
    const site = await this.siteModel.findByIdAndUpdate(id, updateSiteDto, { new: true }).exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    return site;
  }

  async remove(id: string) {
    const site = await this.siteModel.findByIdAndDelete(id).exec();
    if (!site) throw new NotFoundException(`Site ${id} not found`);
    return site;
  }

  /* Regenerar API key para un site ?? */
}
