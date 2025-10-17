import { TestBed } from '@angular/core/testing';

import { CancellationApiService } from './cancellation-api.service';

describe('CancellationApiService', () => {
  let service: CancellationApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CancellationApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
