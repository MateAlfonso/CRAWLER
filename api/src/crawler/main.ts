import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { setTimeout as sleep } from 'node:timers/promises';
import { CrawlerModule } from './crawler.module.js';
import { CrawlerService } from './crawler.service.js';

const POLL_INTERVAL_MS = 5000;

// Proceso sin HTTP: cada pocos segundos pregunta qué sitios toca visitar.
const app = await NestFactory.createApplicationContext(CrawlerModule);
const crawler = app.get(CrawlerService);
const logger = new Logger('Crawler');

while (true) {
  try {
    await crawler.runDueSites();
  } catch (error) {
    // Ej: Mongo no responde. Se reintenta en la próxima vuelta.
    logger.error(error);
  }
  await sleep(POLL_INTERVAL_MS);
}
