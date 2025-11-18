import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateClosePeriodComponent } from './create-close-period.component';

describe('CreateClosePeriodComponent', () => {
  let component: CreateClosePeriodComponent;
  let fixture: ComponentFixture<CreateClosePeriodComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateClosePeriodComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateClosePeriodComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
