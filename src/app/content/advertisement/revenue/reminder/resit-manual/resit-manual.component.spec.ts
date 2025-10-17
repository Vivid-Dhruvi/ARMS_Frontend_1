import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResitManualComponent } from './resit-manual.component';

describe('ResitManualComponent', () => {
  let component: ResitManualComponent;
  let fixture: ComponentFixture<ResitManualComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResitManualComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResitManualComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
