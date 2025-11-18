import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorImportExcelComponent } from './vendor-import-excel.component';

describe('VendorImportExcelComponent', () => {
  let component: VendorImportExcelComponent;
  let fixture: ComponentFixture<VendorImportExcelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VendorImportExcelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VendorImportExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
