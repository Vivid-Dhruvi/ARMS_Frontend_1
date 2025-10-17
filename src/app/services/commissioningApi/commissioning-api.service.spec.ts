import { TestBed } from '@angular/core/testing';

import { CommissioningApiService } from './commissioning-api.service';

describe('CommissioningApiService', () => {
  let service: CommissioningApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CommissioningApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
