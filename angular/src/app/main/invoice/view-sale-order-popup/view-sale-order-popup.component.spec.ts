import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSaleOrderPopupComponent } from './view-sale-order-popup.component';

describe('ViewSaleOrderPopupComponent', () => {
  let component: ViewSaleOrderPopupComponent;
  let fixture: ComponentFixture<ViewSaleOrderPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewSaleOrderPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewSaleOrderPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
