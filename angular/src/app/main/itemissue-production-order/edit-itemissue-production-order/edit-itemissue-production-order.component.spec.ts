import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditItemissueProductionOrderComponent } from './edit-itemissue-production-order.component';

describe('EditItemissueProductionOrderComponent', () => {
  let component: EditItemissueProductionOrderComponent;
  let fixture: ComponentFixture<EditItemissueProductionOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditItemissueProductionOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditItemissueProductionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
