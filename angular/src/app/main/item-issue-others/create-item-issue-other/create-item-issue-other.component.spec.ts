import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemIssueOtherComponent } from './create-item-issue-other.component';

describe('CreateItemIssueOtherComponent', () => {
  let component: CreateItemIssueOtherComponent;
  let fixture: ComponentFixture<CreateItemIssueOtherComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemIssueOtherComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemIssueOtherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
