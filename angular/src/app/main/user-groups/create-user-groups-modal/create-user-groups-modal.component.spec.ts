import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateUserGroupsModalComponent } from './create-user-groups-modal.component';

describe('CreateUserGroupsModalComponent', () => {
  let component: CreateUserGroupsModalComponent;
  let fixture: ComponentFixture<CreateUserGroupsModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateUserGroupsModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateUserGroupsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
