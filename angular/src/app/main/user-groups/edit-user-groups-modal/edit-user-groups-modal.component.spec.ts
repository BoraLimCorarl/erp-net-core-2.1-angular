import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditUserGroupsModalComponent } from './edit-user-groups-modal.component';

describe('EditUserGroupsModalComponent', () => {
  let component: EditUserGroupsModalComponent;
  let fixture: ComponentFixture<EditUserGroupsModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditUserGroupsModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditUserGroupsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
