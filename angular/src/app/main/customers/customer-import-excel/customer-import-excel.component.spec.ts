import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerImportExcelComponent } from './customer-import-excel.component';

describe('CustomerImportExcelComponent', () => {
  let component: CustomerImportExcelComponent;
  let fixture: ComponentFixture<CustomerImportExcelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustomerImportExcelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomerImportExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
