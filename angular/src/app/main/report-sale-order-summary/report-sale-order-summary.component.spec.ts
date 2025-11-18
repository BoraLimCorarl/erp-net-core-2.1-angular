import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportSaleOrderSummaryComponent } from './report-sale-order-summary.component';

describe('ReportSaleOrderSummaryComponent', () => {
  let component: ReportSaleOrderSummaryComponent;
  let fixture: ComponentFixture<ReportSaleOrderSummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportSaleOrderSummaryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportSaleOrderSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
