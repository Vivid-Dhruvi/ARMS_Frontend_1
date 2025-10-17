import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillboardVerificationFormComponent } from './billboard-verification-form.component';

describe('BillboardVerificationFormComponent', () => {
  let component: BillboardVerificationFormComponent;
  let fixture: ComponentFixture<BillboardVerificationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillboardVerificationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillboardVerificationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
