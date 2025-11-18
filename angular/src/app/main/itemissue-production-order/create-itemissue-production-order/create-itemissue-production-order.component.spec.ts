import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemissueProductionOrderComponent } from './create-itemissue-production-order.component';

describe('CreateItemissueProductionOrderComponent', () => {
  let component: CreateItemissueProductionOrderComponent;
  let fixture: ComponentFixture<CreateItemissueProductionOrderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemissueProductionOrderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemissueProductionOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
