import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenewTermsComponent } from './renew-terms.component';

describe('RenewTermsComponent', () => {
  let component: RenewTermsComponent;
  let fixture: ComponentFixture<RenewTermsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenewTermsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RenewTermsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
