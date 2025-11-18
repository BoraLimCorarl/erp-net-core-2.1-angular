import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemReceiptProductionOrderComponent } from './create-item-receipt-production-order.component';

describe('CreateItemReceiptProductionOrderComponent', () => {
  let component: CreateItemReceiptProductionOrderComponent;
  let fixture: ComponentFixture<CreateItemReceiptProductionOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemReceiptProductionOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemReceiptProductionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
