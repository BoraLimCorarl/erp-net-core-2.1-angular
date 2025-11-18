import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditBillSubitemsPopupComponent } from './edit-bill-subitems-popup.component';

describe('EditBillSubitemsPopupComponent', () => {
  let component: EditBillSubitemsPopupComponent;
  let fixture: ComponentFixture<EditBillSubitemsPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditBillSubitemsPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditBillSubitemsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
