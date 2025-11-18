import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportJournalComponent } from './report-journal.component';

describe('ReportJournalComponent', () => {
  let component: ReportJournalComponent;
  let fixture: ComponentFixture<ReportJournalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportJournalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportJournalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
