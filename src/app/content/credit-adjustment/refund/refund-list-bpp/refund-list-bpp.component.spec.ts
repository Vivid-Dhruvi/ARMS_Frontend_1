import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundListBppComponent } from './refund-list-bpp.component';

describe('RefundListBppComponent', () => {
  let component: RefundListBppComponent;
  let fixture: ComponentFixture<RefundListBppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefundListBppComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundListBppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
