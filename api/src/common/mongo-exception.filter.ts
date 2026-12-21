import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import mongoose from 'mongoose';

const DUPLICATE_KEY = 11000;

// Traduce errores de Mongo causados por datos del cliente a 4xx.
// Sin esto, Nest los devuelve como 500.
@Catch(mongoose.Error.CastError, mongoose.mongo.MongoServerError)
export class MongoExceptionFilter extends BaseExceptionFilter {
  override catch(exception: Error & { code?: unknown }, host: ArgumentsHost) {
    super.catch(this.toHttpException(exception), host);
  }

  private toHttpException(exception: Error & { code?: unknown }) {
    if (exception instanceof mongoose.Error.CastError) {
      return new BadRequestException(`Invalid value for ${exception.path}`);
    }
    if (exception.code === DUPLICATE_KEY) {
      return new ConflictException('Duplicate value for a unique field');
    }
    return exception;
  }
}
