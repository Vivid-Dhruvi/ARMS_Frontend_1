import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GovAgencyComponent } from './gov-agency.component';

describe('GovAgencyComponent', () => {
  let component: GovAgencyComponent;
  let fixture: ComponentFixture<GovAgencyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GovAgencyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GovAgencyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
