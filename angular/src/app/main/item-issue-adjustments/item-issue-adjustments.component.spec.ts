import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemIssueAdjustmentsComponent } from './item-issue-adjustments.component';

describe('ItemIssueAdjustmentsComponent', () => {
  let component: ItemIssueAdjustmentsComponent;
  let fixture: ComponentFixture<ItemIssueAdjustmentsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemIssueAdjustmentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemIssueAdjustmentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
