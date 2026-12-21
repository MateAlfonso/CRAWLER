import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { Account, AccountDocument } from './schemas/account.schema.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectModel(Account.name)
    private readonly accountModel: Model<AccountDocument>,
  ) {}

  findByAuth0Id(auth0Id: string) {
    return this.accountModel.findOne({ auth0Id }).exec();
  }

  async createFromAuth0(auth0Id: string, profile: { name: string; email: string }) {
    try {
      return await this.accountModel.create({ auth0Id, ...profile });
    } catch (error) {
      // Si otro pedido simultáneo del mismo usuario la creó primero, se usa esa.
      // Si no, el email es de otra cuenta: el error sigue y termina en 409.
      const existing = await this.findByAuth0Id(auth0Id);
      if (existing) return existing;
      throw error;
    }
  }

  async regenerateApiKey(id: Types.ObjectId) {
    const account = await this.accountModel
      .findByIdAndUpdate(id, { apiKey: randomUUID() }, { returnDocument: 'after' })
      .exec();
    if (!account) throw new NotFoundException(`Account ${id.toString()} not found`);
    return account;
  }
}
