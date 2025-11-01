import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgHierarchyViewComponent } from './ng-hierarchy-view.component';

describe('NgHierarchyViewComponent', () => {
  let component: NgHierarchyViewComponent;
  let fixture: ComponentFixture<NgHierarchyViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgHierarchyViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgHierarchyViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
