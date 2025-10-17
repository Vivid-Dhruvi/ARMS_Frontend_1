import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaApplicationFormComponent } from './media-application-form.component';

describe('MediaApplicationFormComponent', () => {
  let component: MediaApplicationFormComponent;
  let fixture: ComponentFixture<MediaApplicationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaApplicationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
