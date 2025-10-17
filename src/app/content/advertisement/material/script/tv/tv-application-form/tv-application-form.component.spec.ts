import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TvApplicationFormComponent } from './tv-application-form.component';

describe('TvApplicationFormComponent', () => {
  let component: TvApplicationFormComponent;
  let fixture: ComponentFixture<TvApplicationFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TvApplicationFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TvApplicationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
