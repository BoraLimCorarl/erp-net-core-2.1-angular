import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemIssueOthersComponent } from './item-issue-others.component';

describe('ItemIssueOthersComponent', () => {
  let component: ItemIssueOthersComponent;
  let fixture: ComponentFixture<ItemIssueOthersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemIssueOthersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemIssueOthersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
