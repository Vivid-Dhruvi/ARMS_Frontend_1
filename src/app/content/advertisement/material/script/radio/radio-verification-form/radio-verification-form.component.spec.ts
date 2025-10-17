import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioVerificationFormComponent } from './radio-verification-form.component';

describe('RadioVerificationFormComponent', () => {
  let component: RadioVerificationFormComponent;
  let fixture: ComponentFixture<RadioVerificationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioVerificationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioVerificationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
