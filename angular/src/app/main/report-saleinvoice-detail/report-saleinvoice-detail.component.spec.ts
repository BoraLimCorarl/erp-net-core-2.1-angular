import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportSaleinvoiceDetailComponent } from './report-saleinvoice-detail.component';

describe('ReportSaleinvoiceDetailComponent', () => {
  let component: ReportSaleinvoiceDetailComponent;
  let fixture: ComponentFixture<ReportSaleinvoiceDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportSaleinvoiceDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportSaleinvoiceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
