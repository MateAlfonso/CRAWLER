import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { SitesController } from './sites.controller.js';
import { SitesService } from './sites.service.js';
import { SnapshotsService } from '../snapshots/snapshots.service.js';
import { Site } from './schemas/site.schemas.js';


describe('SitesController', () => {
  let controller: SitesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SitesController],
      providers: [SitesService,
        {
          provide: getModelToken(Site.name),
          useValue: {},
        },
        { provide: SnapshotsService, useValue: {} },
      ],
    }).compile();

    controller = module.get<SitesController>(SitesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
