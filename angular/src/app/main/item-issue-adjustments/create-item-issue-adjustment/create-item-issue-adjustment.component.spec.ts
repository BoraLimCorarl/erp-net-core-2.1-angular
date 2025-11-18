import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemIssueAdjustmentComponent } from './create-item-issue-adjustment.component';

describe('CreateItemIssueAdjustmentComponent', () => {
  let component: CreateItemIssueAdjustmentComponent;
  let fixture: ComponentFixture<CreateItemIssueAdjustmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemIssueAdjustmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemIssueAdjustmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
