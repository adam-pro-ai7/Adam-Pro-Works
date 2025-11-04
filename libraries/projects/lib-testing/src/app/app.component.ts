import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HNode, NgHierarchyViewComponent } from 'ng-hierarchy-view';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,NgHierarchyViewComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss' 
})
export class AppComponent {
  title = 'Hierarchy View Demo';

  // Example hierarchical data
  hierarchyData: HNode[] = [
    {
      id: 1,
      label: 'Head Office',
      children: [
        {
          id: 2,
          label: 'HR Department',
          children: [
            { id: 3, label: 'Recruitment Team' },
            { id: 4, label: 'Payroll Team' }
          ]
        },
        {
          id: 5,
          label: 'IT Department',
          children: [
            {
              id: 6,
              label: 'Development',
              children: [
                { id: 7, label: 'Frontend Team' },
                { id: 8, label: 'Backend Team' }
              ]
            },
            { id: 9, label: 'Support Team' }
          ]
        }
      ]
    }
  ];

  // Optional custom config (key mapping)
  hierarchyConfig = {
    idKey: 'id',
    labelKey: 'label',
    childrenKey: 'children'
  };

  onNodeSelected(node: HNode) {
    console.log('Selected Node:', node);
  }
}
