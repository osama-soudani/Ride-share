import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';

/**
 * Placeholder for offreTrajet (:8089). The backend module is a bare Spring
 * Boot skeleton today (Application class only, no controller/entity), so this
 * page intentionally performs NO HTTP calls. Replace with the real list/form
 * once the service exposes its REST endpoints under /api/trajet/**.
 */
@Component({
  templateUrl: './trajet-page.html',
  styleUrl: './trajet-page.css',
  selector: 'app-trajet-page',
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatListModule],
})
export class TrajetPage {}
