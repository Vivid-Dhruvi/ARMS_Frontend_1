import { TestBed } from '@angular/core/testing';

import { SeniorPenalityService } from './senior-penality.service';

describe('SeniorPenalityService', () => {
  let service: SeniorPenalityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeniorPenalityService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
