import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditInvoiceSubitemsPopupComponent } from './edit-invoice-subitems-popup.component';

describe('EditInvoiceSubitemsPopupComponent', () => {
  let component: EditInvoiceSubitemsPopupComponent;
  let fixture: ComponentFixture<EditInvoiceSubitemsPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditInvoiceSubitemsPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditInvoiceSubitemsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
