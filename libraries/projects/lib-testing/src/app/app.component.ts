import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgHierarchyViewComponent } from 'ng-hierarchy-view';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,NgHierarchyViewComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'lib-testing';
}
