import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemissueProductionOrderPopupComponent } from './edit-itemissue-production-order-popup.component';

describe('EditItemissueProductionOrderPopupComponent', () => {
  let component: EditItemissueProductionOrderPopupComponent;
  let fixture: ComponentFixture<EditItemissueProductionOrderPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemissueProductionOrderPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemissueProductionOrderPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
