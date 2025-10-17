import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundList2Component } from './refund-list-provider.component';

describe('RefundList2Component', () => {
  let component: RefundList2Component;
  let fixture: ComponentFixture<RefundList2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefundList2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundList2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
