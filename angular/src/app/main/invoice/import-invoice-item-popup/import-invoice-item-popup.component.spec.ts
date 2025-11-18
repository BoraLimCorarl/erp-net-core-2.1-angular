import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportInvoiceItemPopupComponent } from './import-invoice-item-popup.component';

describe('ImportInvoiceItemPopupComponent', () => {
  let component: ImportInvoiceItemPopupComponent;
  let fixture: ComponentFixture<ImportInvoiceItemPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ImportInvoiceItemPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportInvoiceItemPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
