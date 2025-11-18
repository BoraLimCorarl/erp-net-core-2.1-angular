import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportSaleinvoiceComponent } from './report-saleinvoice.component';

describe('ReportSaleinvoiceComponent', () => {
  let component: ReportSaleinvoiceComponent;
  let fixture: ComponentFixture<ReportSaleinvoiceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportSaleinvoiceComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportSaleinvoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
