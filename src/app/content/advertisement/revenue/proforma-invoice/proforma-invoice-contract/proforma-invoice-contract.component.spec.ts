import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProformaInvoiceContractComponent } from './proforma-invoice-contract.component';

describe('ProformaInvoiceContractComponent', () => {
  let component: ProformaInvoiceContractComponent;
  let fixture: ComponentFixture<ProformaInvoiceContractComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProformaInvoiceContractComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProformaInvoiceContractComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
