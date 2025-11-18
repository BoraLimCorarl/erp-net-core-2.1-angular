import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceSaleOrderComponent } from './invoice.component';

describe('InvoiceComponent', () => {
    let component: InvoiceSaleOrderComponent;
    let fixture: ComponentFixture<InvoiceSaleOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
        declarations: [InvoiceSaleOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
      fixture = TestBed.createComponent(InvoiceSaleOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
