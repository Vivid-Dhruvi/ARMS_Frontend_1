import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundLayoutComponent } from './refund-layout.component';

describe('RefundLayoutComponent', () => {
  let component: RefundLayoutComponent;
  let fixture: ComponentFixture<RefundLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefundLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
