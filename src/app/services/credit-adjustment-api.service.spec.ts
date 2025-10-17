import { TestBed } from '@angular/core/testing';

import { CreditAdjustmentApiService } from './credit-adjustment-api.service';

describe('CreditAdjustmentApiService', () => {
  let service: CreditAdjustmentApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CreditAdjustmentApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
