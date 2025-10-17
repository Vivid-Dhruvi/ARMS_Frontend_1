import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaVerificationFormComponent } from './media-verification-form.component';

describe('MediaVerificationFormComponent', () => {
  let component: MediaVerificationFormComponent;
  let fixture: ComponentFixture<MediaVerificationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaVerificationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaVerificationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
