import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemReceiptProductionOrdersComponent } from './item-receipt-production-orders.component';

describe('ItemReceiptProductionOrdersComponent', () => {
  let component: ItemReceiptProductionOrdersComponent;
  let fixture: ComponentFixture<ItemReceiptProductionOrdersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemReceiptProductionOrdersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemReceiptProductionOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
