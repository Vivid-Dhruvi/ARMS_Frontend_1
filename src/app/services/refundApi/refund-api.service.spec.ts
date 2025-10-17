import { TestBed } from '@angular/core/testing';

import { RefundApiService } from './refund-api.service';

describe('RefundApiService', () => {
  let service: RefundApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RefundApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
