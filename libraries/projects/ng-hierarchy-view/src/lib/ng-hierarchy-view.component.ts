import { Component } from '@angular/core';

@Component({
  selector: 'ng-hierarchy-view',
  standalone: true,
  imports: [],
  template: `
  <ul class="tree">
  <li>
    <span class="node">📁 Parent Category</span>
    <ul>
      <li>
        <span class="node">📂 Sub Category 1</span>
        <ul>
          <li><span class="node">📄 Child Item 1</span></li>
          <li><span class="node">📄 Child Item 2</span></li>
        </ul>
      </li>
      <li><span class="node">📂 Sub Category 2</span></li>
    </ul>
  </li>
</ul>

  `,
  styles: `
  .tree,
.tree ul {
  list-style: none;
  margin: 0;
  padding-left: 1rem;
}

.tree li {
  margin: 0.3rem 0;
  position: relative;
}

.tree li::before {
  content: "";
  position: absolute;
  top: -0.3rem;
  left: -0.5rem;
  border-left: 1px solid #ccc;
  border-bottom: 1px solid #ccc;
  width: 0.5rem;
  height: 1rem;
}

.node {
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.node:hover {
  background: #f0f0f0;
}
`
})
export class NgHierarchyViewComponent {

}
