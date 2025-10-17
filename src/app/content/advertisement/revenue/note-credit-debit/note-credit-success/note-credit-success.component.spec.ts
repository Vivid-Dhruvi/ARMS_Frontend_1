import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteCreditSuccessComponent } from './note-credit-success.component';

describe('NoteCreditSuccessComponent', () => {
  let component: NoteCreditSuccessComponent;
  let fixture: ComponentFixture<NoteCreditSuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteCreditSuccessComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoteCreditSuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
