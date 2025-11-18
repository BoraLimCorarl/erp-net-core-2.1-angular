import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateItemIssueOtherComponent } from './update-item-issue-other.component';

describe('UpdateItemIssueOtherComponent', () => {
  let component: UpdateItemIssueOtherComponent;
  let fixture: ComponentFixture<UpdateItemIssueOtherComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UpdateItemIssueOtherComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateItemIssueOtherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
