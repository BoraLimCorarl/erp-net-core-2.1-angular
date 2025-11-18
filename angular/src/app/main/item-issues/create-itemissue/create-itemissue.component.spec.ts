import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateItemissueComponent } from './create-itemissue.component';

describe('CreateItemissueComponent', () => {
  let component: CreateItemissueComponent;
  let fixture: ComponentFixture<CreateItemissueComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateItemissueComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateItemissueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
