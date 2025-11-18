import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemIssueTransferPopupComponent } from './edit-item-issue-transfer-popup.component';

describe('EditItemIssueTransferPopupComponent', () => {
  let component: EditItemIssueTransferPopupComponent;
  let fixture: ComponentFixture<EditItemIssueTransferPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemIssueTransferPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemIssueTransferPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
