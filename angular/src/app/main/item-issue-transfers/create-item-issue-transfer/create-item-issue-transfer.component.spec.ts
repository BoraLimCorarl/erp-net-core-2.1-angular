import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemIssueTransferComponent } from './create-item-issue-transfer.component';

describe('CreateItemIssueTransferComponent', () => {
  let component: CreateItemIssueTransferComponent;
  let fixture: ComponentFixture<CreateItemIssueTransferComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemIssueTransferComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemIssueTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
