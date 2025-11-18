import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductionOrderPopupComponent } from './production-order-popup.component';

describe('ProductionOrderPopupComponent', () => {
  let component: ProductionOrderPopupComponent;
  let fixture: ComponentFixture<ProductionOrderPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProductionOrderPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProductionOrderPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
