import { TestBed } from '@angular/core/testing';

import { BankguaranteeApiService } from './bankguarantee-api.service';

describe('BankguaranteeApiService', () => {
  let service: BankguaranteeApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BankguaranteeApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
