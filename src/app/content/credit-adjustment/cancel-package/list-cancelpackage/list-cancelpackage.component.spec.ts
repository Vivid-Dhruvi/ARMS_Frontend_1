import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListCancelpackageComponent } from './list-cancelpackage.component';

describe('ListCancelpackageComponent', () => {
  let component: ListCancelpackageComponent;
  let fixture: ComponentFixture<ListCancelpackageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListCancelpackageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListCancelpackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
