import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillboardApplicationFormComponent } from './billboard-application-form.component';

describe('BillboardApplicationFormComponent', () => {
  let component: BillboardApplicationFormComponent;
  let fixture: ComponentFixture<BillboardApplicationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillboardApplicationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillboardApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
