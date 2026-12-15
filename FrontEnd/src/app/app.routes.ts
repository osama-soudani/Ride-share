import { Routes } from '@angular/router';
import { RideRequestForm } from './components/ride-request-form/ride-request-form';
import { RideRequestList } from './components/ride-request-list/ride-request-list';

export const routes: Routes = [
  { path: '', component: RideRequestList },
  { path: 'new', component: RideRequestForm },
  { path: 'edit/:id', component: RideRequestForm },
  { path: '**', redirectTo: '' },
];
