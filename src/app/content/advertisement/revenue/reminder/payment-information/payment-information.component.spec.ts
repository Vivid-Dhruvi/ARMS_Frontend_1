import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentInformationClientComponent } from './payment-information.component';

describe('PaymentInformationClientComponent', () => {
  let component: PaymentInformationClientComponent;
  let fixture: ComponentFixture<PaymentInformationClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentInformationClientComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentInformationClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
