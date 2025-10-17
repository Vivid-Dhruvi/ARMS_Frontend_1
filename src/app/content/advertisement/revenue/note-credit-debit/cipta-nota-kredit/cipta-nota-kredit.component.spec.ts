import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CiptaNotaKreditComponent } from './cipta-nota-kredit.component';

describe('CiptaNotaKreditComponent', () => {
  let component: CiptaNotaKreditComponent;
  let fixture: ComponentFixture<CiptaNotaKreditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CiptaNotaKreditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CiptaNotaKreditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
