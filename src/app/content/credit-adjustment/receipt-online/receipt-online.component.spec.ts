import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReceiptOnlineComponent } from './receipt-online.component';

describe('ReceiptOnlineComponent', () => {
  let component: ReceiptOnlineComponent;
  let fixture: ComponentFixture<ReceiptOnlineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReceiptOnlineComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReceiptOnlineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
