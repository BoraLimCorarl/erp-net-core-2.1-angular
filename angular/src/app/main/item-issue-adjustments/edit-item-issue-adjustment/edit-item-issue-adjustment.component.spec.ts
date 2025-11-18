import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemIssueAdjustmentComponent } from './edit-item-issue-adjustment.component';

describe('EditItemIssueAdjustmentComponent', () => {
  let component: EditItemIssueAdjustmentComponent;
  let fixture: ComponentFixture<EditItemIssueAdjustmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemIssueAdjustmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemIssueAdjustmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
