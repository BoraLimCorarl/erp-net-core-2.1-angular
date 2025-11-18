import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportLedgerComponent } from './report-ledger.component';

describe('ReportLedgerComponent', () => {
  let component: ReportLedgerComponent;
  let fixture: ComponentFixture<ReportLedgerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportLedgerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportLedgerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
