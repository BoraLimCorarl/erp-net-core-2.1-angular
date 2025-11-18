import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditSaleOrderItemPopupComponent } from './edit-sale-order-item-popup.component';

describe('EditSaleOrderItemPopupComponent', () => {
  let component: EditSaleOrderItemPopupComponent;
  let fixture: ComponentFixture<EditSaleOrderItemPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditSaleOrderItemPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSaleOrderItemPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
