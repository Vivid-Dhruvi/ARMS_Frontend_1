import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaDocumentFormComponent } from './media-document-form.component';

describe('MediaDocumentFormComponent', () => {
  let component: MediaDocumentFormComponent;
  let fixture: ComponentFixture<MediaDocumentFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaDocumentFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaDocumentFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
