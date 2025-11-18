import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemIssueTransfersComponent } from './item-issue-transfers.component';

describe('ItemIssueTransfersComponent', () => {
  let component: ItemIssueTransfersComponent;
  let fixture: ComponentFixture<ItemIssueTransfersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemIssueTransfersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemIssueTransfersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
