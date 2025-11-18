import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPurchaseOrderItemPopupComponent } from './edit-purchase-order-item-popup.component';

describe('EditPurchaseOrderItemPopupComponent', () => {
  let component: EditPurchaseOrderItemPopupComponent;
  let fixture: ComponentFixture<EditPurchaseOrderItemPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditPurchaseOrderItemPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditPurchaseOrderItemPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
