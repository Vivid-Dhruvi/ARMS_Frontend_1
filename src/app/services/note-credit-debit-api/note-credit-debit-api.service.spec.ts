import { TestBed } from '@angular/core/testing';

import { NoteCreditDebitApiService } from './note-credit-debit-api.service';

describe('NoteCreditDebitApiService', () => {
  let service: NoteCreditDebitApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NoteCreditDebitApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
