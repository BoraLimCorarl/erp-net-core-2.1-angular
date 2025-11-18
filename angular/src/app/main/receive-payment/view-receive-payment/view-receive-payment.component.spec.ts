import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewReceivePaymentComponent } from './view-receive-payment.component';

describe('ViewReceivePaymentComponent', () => {
  let component: ViewReceivePaymentComponent;
  let fixture: ComponentFixture<ViewReceivePaymentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewReceivePaymentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewReceivePaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
