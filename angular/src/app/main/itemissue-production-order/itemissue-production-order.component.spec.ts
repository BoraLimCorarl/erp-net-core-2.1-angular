import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemissueProductionOrderComponent } from './itemissue-production-order.component';

describe('ItemissueProductionOrderComponent', () => {
  let component: ItemissueProductionOrderComponent;
  let fixture: ComponentFixture<ItemissueProductionOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemissueProductionOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemissueProductionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
