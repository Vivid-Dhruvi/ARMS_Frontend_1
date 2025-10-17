import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BorangNotaKreditComponent } from './borang-nota-kredit.component';

describe('BorangNotaKreditComponent', () => {
  let component: BorangNotaKreditComponent;
  let fixture: ComponentFixture<BorangNotaKreditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BorangNotaKreditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BorangNotaKreditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
