import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportPurchaseOrderSummaryComponent } from './report-purchase-order-summary.component';

describe('ReportPurchaseOrderSummaryComponent', () => {
  let component: ReportPurchaseOrderSummaryComponent;
  let fixture: ComponentFixture<ReportPurchaseOrderSummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportPurchaseOrderSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportPurchaseOrderSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
