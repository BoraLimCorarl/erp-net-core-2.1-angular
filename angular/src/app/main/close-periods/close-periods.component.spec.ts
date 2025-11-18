import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClosePeriodsComponent } from './close-periods.component';

describe('ClosePeriodsComponent', () => {
  let component: ClosePeriodsComponent;
  let fixture: ComponentFixture<ClosePeriodsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClosePeriodsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClosePeriodsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
