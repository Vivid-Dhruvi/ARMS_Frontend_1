import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoteCreditDebitComponent } from './note-credit-debit.component';

describe('NoteCreditDebitComponent', () => {
  let component: NoteCreditDebitComponent;
  let fixture: ComponentFixture<NoteCreditDebitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoteCreditDebitComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoteCreditDebitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
