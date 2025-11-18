import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemIssueTransferComponent } from './edit-item-issue-transfer.component';

describe('EditItemIssueTransferComponent', () => {
  let component: EditItemIssueTransferComponent;
  let fixture: ComponentFixture<EditItemIssueTransferComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemIssueTransferComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemIssueTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
