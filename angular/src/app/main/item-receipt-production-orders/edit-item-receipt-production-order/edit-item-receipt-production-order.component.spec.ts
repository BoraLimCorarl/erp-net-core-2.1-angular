import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemReceiptProductionOrderComponent } from './edit-item-receipt-production-order.component';

describe('EditItemReceiptProductionOrderComponent', () => {
  let component: EditItemReceiptProductionOrderComponent;
  let fixture: ComponentFixture<EditItemReceiptProductionOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemReceiptProductionOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemReceiptProductionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
