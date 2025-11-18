import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportCashComponent } from './report-cash.component';

describe('ReportCashComponent', () => {
  let component: ReportCashComponent;
  let fixture: ComponentFixture<ReportCashComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReportCashComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReportCashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
