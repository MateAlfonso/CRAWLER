import { Test, TestingModule } from '@nestjs/testing';
import { SitesService } from './sites.service.js';
import { getModelToken } from '@nestjs/mongoose';
import { SnapshotsService } from '../snapshots/snapshots.service.js';
import { Site } from './schemas/site.schemas.js';

describe('SitesService', () => {
  let service: SitesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SitesService,
        {
          provide: getModelToken(Site.name),
          useValue: {},
        },
        { provide: SnapshotsService, useValue: {} },
      ],
    }).compile();

    service = module.get<SitesService>(SitesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  
});
