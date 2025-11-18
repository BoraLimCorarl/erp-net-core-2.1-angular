import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxsComponent } from './taxs.component';

describe('TaxsComponent', () => {
  let component: TaxsComponent;
  let fixture: ComponentFixture<TaxsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TaxsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TaxsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
