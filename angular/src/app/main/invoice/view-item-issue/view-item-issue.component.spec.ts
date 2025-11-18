import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewItemIssueComponent } from './view-item-issue.component';

describe('ViewItemIssueComponent', () => {
  let component: ViewItemIssueComponent;
  let fixture: ComponentFixture<ViewItemIssueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewItemIssueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewItemIssueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
