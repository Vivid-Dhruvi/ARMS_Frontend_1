import { TestBed } from '@angular/core/testing';

import { AdvertisingApiService } from './advertising-api.service';

describe('AdvertisingApiService', () => {
  let service: AdvertisingApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AdvertisingApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
