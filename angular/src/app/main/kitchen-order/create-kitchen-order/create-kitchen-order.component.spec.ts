import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateKitchenOrderComponent } from './create-kitchen-order.component';

describe('CreateInvoiceComponent', () => {
  let component: CreateKitchenOrderComponent;
  let fixture: ComponentFixture<CreateKitchenOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateKitchenOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateKitchenOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
