import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateWithdrawComponent } from './update-withdraw.component';

describe('UpdateWithdrawComponent', () => {
  let component: UpdateWithdrawComponent;
  let fixture: ComponentFixture<UpdateWithdrawComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UpdateWithdrawComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateWithdrawComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
