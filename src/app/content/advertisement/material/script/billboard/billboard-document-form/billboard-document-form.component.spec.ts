import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillboardDocumentFormComponent } from './billboard-document-form.component';

describe('BillboardDocumentFormComponent', () => {
  let component: BillboardDocumentFormComponent;
  let fixture: ComponentFixture<BillboardDocumentFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillboardDocumentFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillboardDocumentFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
