import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { Account, AccountDocument } from './schemas/account.schema.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { UpdateAccountDto } from './dto/update-account.dto.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(Account.name)
    private readonly accountModel: Model<AccountDocument>,
  ) {}

  create(dto: CreateAccountDto) {
    return this.accountModel.create(dto);
  }

  findAll() {
    return this.accountModel.find().exec();
  }

  async findOne(id: string) {
    const account = await this.accountModel.findById(id).populate('Sites', 'name url').exec();
    if (!account) throw new NotFoundException(`Account ${id} not found`);
    return account;
  }

  async update(id: string, dto: UpdateAccountDto) {
    const account = await this.accountModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!account) throw new NotFoundException(`Account ${id} not found`);
    return account;
  }

  async remove(id: string) {
    const account = await this.accountModel.findByIdAndDelete(id).exec();
    if (!account) throw new NotFoundException(`Account ${id} not found`);
    return account;
  }
  
  /* Regenerar API key para un account ?? */

  async regenerateApiKey(id: string) {
    const account = await this.accountModel.findByIdAndUpdate(id, { apiKey: randomUUID() }, { new: true }).exec();
    if (!account) throw new NotFoundException(`Account ${id} not found`);
    return account;
  }
}
