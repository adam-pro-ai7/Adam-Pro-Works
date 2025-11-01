import { TestBed } from '@angular/core/testing';

import { NgHierarchyViewService } from './ng-hierarchy-view.service';

describe('NgHierarchyViewService', () => {
  let service: NgHierarchyViewService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NgHierarchyViewService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
