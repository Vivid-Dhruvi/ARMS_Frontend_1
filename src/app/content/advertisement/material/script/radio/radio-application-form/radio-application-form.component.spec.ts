import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioApplicationFormComponent } from './radio-application-form.component';

describe('RadioApplicationFormComponent', () => {
  let component: RadioApplicationFormComponent;
  let fixture: ComponentFixture<RadioApplicationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioApplicationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
