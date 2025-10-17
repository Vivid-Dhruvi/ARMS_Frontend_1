import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReceiptManualComponent } from './receipt-manual.component';

describe('ReceiptManualComponent', () => {
  let component: ReceiptManualComponent;
  let fixture: ComponentFixture<ReceiptManualComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReceiptManualComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReceiptManualComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
