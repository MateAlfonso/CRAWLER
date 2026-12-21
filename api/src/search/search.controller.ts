import { BadRequestException, Controller, Get, Headers, Inject, Query } from '@nestjs/common';
import { SearchService } from './search.service.js';

@Controller('search')
export class SearchController {
  constructor(@Inject(SearchService) private readonly searchService: SearchService) {}

  // GET /search?q=palabra1+palabra2   Authorization: <API Key>
  @Get()
  search(@Headers('authorization') apiKey: string | undefined, @Query('q') q: unknown) {
    const words = typeof q === 'string' ? q.split(/[\s"\\]+/).filter(Boolean) : [];
    if (words.length === 0) throw new BadRequestException('Missing query parameter: q');
    return this.searchService.search(apiKey, words);
  }
}
