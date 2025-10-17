import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundListApproverComponent } from './refund-list-approver.component';

describe('RefundListApproverComponent', () => {
  let component: RefundListApproverComponent;
  let fixture: ComponentFixture<RefundListApproverComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefundListApproverComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundListApproverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
