import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioDocumentFormComponent } from './radio-document-form.component';

describe('RadioDocumentFormComponent', () => {
  let component: RadioDocumentFormComponent;
  let fixture: ComponentFixture<RadioDocumentFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioDocumentFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioDocumentFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
