import { Routes } from '@angular/router';
import { IdeasListComponent } from './features/ideas-list/ideas-list.component';

export const routes: Routes = [
  { path: '', component: IdeasListComponent },
  {
    path: 'idea/:uuid/deep-dive',
    loadComponent: () => import('./features/deep-dive/deep-dive.component').then(m => m.DeepDiveComponent),
  },
  {
    path: 'idea/:uuid/competitors',
    loadComponent: () => import('./features/competitors/competitors.component').then(m => m.CompetitorsComponent),
  },
  {
    path: 'idea/:uuid/build-plan',
    loadComponent: () => import('./features/build-plan/build-plan.component').then(m => m.BuildPlanComponent),
  },
  { path: '**', redirectTo: '' },
];
