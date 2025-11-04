import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { HConfig, HNode, NgHierarchyViewService } from './ng-hierarchy-view.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ng-hierarchy-view',
  standalone: true,
  imports: [CommonModule],
  template: `
<!-- ng-hierarchy-view.component.html -->
<div class="nhv-wrapper">
  <div class="nhv-toolbar">
    <input
      type="text" 
      placeholder="Search..."
      [value]="searchText"
      (input)="onSearchInput($event)"
      class="nhv-search"
      aria-label="Search hierarchy"
    />
  </div>

  <div class="nhv-tree" role="tree">
    <ng-container *ngIf="tree && tree.length; else emptyBlock">
      <ul class="nhv-list">
        <ng-container *ngFor="let node of tree; trackBy: trackById">
          <ng-template
            [ngTemplateOutlet]="nodeTemplate"
            [ngTemplateOutletContext]="{ $implicit: node, level: 0 }"
          ></ng-template>
        </ng-container>
      </ul>
    </ng-container>

    <ng-template #emptyBlock>
      <div class="nhv-empty">No items</div>
    </ng-template>
  </div>

  <!-- Recursive Node Template -->
  <ng-template #nodeTemplate let-node let-level="level">
    <li
      class="nhv-item"
      [attr.data-level]="level"
      role="treeitem"
      [attr.aria-expanded]="isExpanded(node)"
    >
      <div class="nhv-row" (click)="selectNode(node)">
        <button
          type="button"
          class="nhv-toggle"
          *ngIf="node[config?.childrenKey || 'children']?.length"
          (click)="toggle(node); $event.stopPropagation();"
          [attr.aria-label]="isExpanded(node) ? 'Collapse' : 'Expand'"
        >
          <span class="caret" [class.open]="isExpanded(node)"></span>
        </button>

        <div
          class="nhv-label"
          [class.match]="highlightMatches && isMatch(node)"
          [title]="node[config?.labelKey || 'label']"
        >
          {{ node[config?.labelKey || 'label'] }}
        </div>
      </div>

      <!-- Children -->
      <ul
        class="nhv-list"
        *ngIf="
          node[config?.childrenKey || 'children']?.length && isExpanded(node)
        "
      >
        <ng-container
          *ngFor="
            let child of node[config?.childrenKey || 'children'];
            trackBy: trackById
          "
        >
          <ng-template
            [ngTemplateOutlet]="nodeTemplate"
            [ngTemplateOutletContext]="{
              $implicit: child,
              level: level + 1
            }"
          ></ng-template>
        </ng-container>
      </ul>
    </li>
  </ng-template>
</div>



  `,
  styles: `
 /* ng-hierarchy-view.component.css */
.nhv-wrapper {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
  font-size: 14px;
  color: #222;
  max-width: 480px;
}

.nhv-toolbar {
  padding: 8px 10px;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  gap: 8px;
  align-items: center;
}

.nhv-search {
  width: 100%;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid #ddd;
  outline: none;
}
.nhv-search:focus {
  border-color: #9aaedc;
  box-shadow: 0 0 0 3px rgba(154,174,220,0.12);
}

.nhv-tree {
  padding: 8px;
  max-height: 420px;
  overflow: auto;
}

.nhv-list {
  list-style: none;
  margin: 0;
  padding-left: 12px;
}

.nhv-item {
  margin: 4px 0;
}

/* row */
.nhv-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border-radius: 6px;
  cursor: pointer;
  user-select: none;
}
.nhv-row:hover {
  background: rgba(0,0,0,0.03);
}

/* toggle caret */
.nhv-toggle {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.caret {
  display: inline-block;
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 7px solid #444;
  transform: rotate(0deg);
  transition: transform 0.15s ease;
}
.caret.open {
  transform: rotate(180deg);
}

/* label and highlight */
.nhv-label {
  padding: 3px 6px;
  border-radius: 4px;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nhv-label.match {
  background: linear-gradient(90deg, rgba(255,255,0,0.18), rgba(255,255,0,0.06));
  border: 1px dashed rgba(0,0,0,0.06);
}

/* empty */
.nhv-empty {
  padding: 12px;
  color: #666;
  font-style: italic;
}

`
})
export class NgHierarchyViewComponent {
    @Input() tree: HNode[] = [];
  @Input() config: HConfig = {};
  @Input() highlightMatches = true;

  @Output() nodeSelected = new EventEmitter<HNode>();
  @Output() nodeToggled = new EventEmitter<{ node: HNode; expanded: boolean }>();

  public flatNodes: HNode[] = [];
  public searchResults: HNode[] = [];
  public searchText = '';

  // ...

  onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchText = input.value || '';
    this.search();
  }


  // local expand state keyed by node id (stringified)
  private expanded = new Set<string>();



  constructor(private svc: NgHierarchyViewService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tree']) {
      this.rebuildFlat();
    }
    if (changes['config']) {
      // nothing to do special — keys are read by service methods
    }
  }

  private idKey(): string {
    return this.config?.idKey || 'id';
  }

  private childrenKey(): string {
    return this.config?.childrenKey || 'children';
  }

  // create flattened cache for quick operations
  private rebuildFlat(): void {
    this.flatNodes = this.svc.flatten(this.tree || [], this.config || {});
  }

  // toggle expand/collapse
  toggle(node: HNode): void {
    const id = this.nodeId(node);
    if (!id) return;
    const key = String(id);
    const was = this.expanded.has(key);
    if (was) {
      this.expanded.delete(key);
    } else {
      this.expanded.add(key);
    }
    this.nodeToggled.emit({ node, expanded: !was });
  }

  isExpanded(node: HNode): boolean {
    const id = this.nodeId(node);
    if (!id) return false;
    return this.expanded.has(String(id));
  }

  // Get node id safe
  nodeId(node: HNode): any {
    return node ? node[this.idKey()] : null;
  }

  // select node
  selectNode(node: HNode): void {
    this.nodeSelected.emit(node);
  }

  // search nodes by label (default)
  search(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      this.searchResults = [];
      return;
    }
    this.searchResults = this.svc.searchNodes(
      this.tree || [],
      this.searchText,
      this.config || {},
      'label'
    );

    // auto-expand path to each matched node
    for (const matched of this.searchResults) {
      const id = this.nodeId(matched);
      if (!id) continue;
      const path = this.svc.getPathById(this.tree || [], id, this.config || {});
      for (const p of path) {
        const pid = this.nodeId(p);
        if (pid) this.expanded.add(String(pid));
      }
    }
  }

  // highlight check for a node (if search is active)
  isMatch(node: HNode): boolean {
    if (!this.searchResults?.length) return false;
    const id = this.nodeId(node);
    return this.searchResults.some(n => String(this.nodeId(n)) === String(id));
  }

  // utility for tracking in ngFor
  trackById(index: number, node: HNode) {
    return this.nodeId(node) ?? index;
  }
}
