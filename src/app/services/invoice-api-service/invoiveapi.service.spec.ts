import { TestBed } from '@angular/core/testing';

import { InvoiceapiService } from './invoiveapi.service';

describe('InvoiveapiService', () => {
  let service: InvoiceapiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InvoiceapiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
