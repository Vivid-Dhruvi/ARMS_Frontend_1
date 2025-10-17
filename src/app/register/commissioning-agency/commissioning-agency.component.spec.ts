import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommissioningAgencyComponent } from './commissioning-agency.component';

describe('CommissioningAgencyComponent', () => {
  let component: CommissioningAgencyComponent;
  let fixture: ComponentFixture<CommissioningAgencyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommissioningAgencyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommissioningAgencyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
