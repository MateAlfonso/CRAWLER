import { NestFactory } from '@nestjs/core';
import { SearchModule } from './search.module.js';

const app = await NestFactory.create(SearchModule);
// Lo consumen otros sitios desde el navegador; lo que autoriza es el API Key.
app.enableCors();
await app.listen(process.env.SEARCH_PORT ?? 3002);
