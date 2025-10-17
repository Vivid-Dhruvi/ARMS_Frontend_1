import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TvVerificationFormComponent } from './tv-verification-form.component';

describe('TvVerificationFormComponent', () => {
  let component: TvVerificationFormComponent;
  let fixture: ComponentFixture<TvVerificationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TvVerificationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TvVerificationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
