import { Component, computed, input, signal } from '@angular/core';

const bundledPhotos: Readonly<Record<string, string>> = {
  'https://upload.wikimedia.org/wikipedia/commons/f/f0/Toyota_RAV4_2018_%28XA40%29_CUV_Front.jpg':
    '/images/vehicles/demo-rav4.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/4/40/Nissan_NOTE_%28E12%29_front.JPG':
    '/images/vehicles/demo-note.jpg',
};

@Component({
  selector: 'bingwa-vehicle-photo',
  host: { style: 'display: block' },
  template: `
    @if (source(); as url) {
      @if (failedSource() !== url) {
        <img class="car-image" [src]="url" [alt]="description()" [loading]="eager() ? 'eager' : 'lazy'"
          referrerpolicy="no-referrer" (error)="failedSource.set(url)" />
      } @else {
        <span class="photo-pending">Photo unavailable</span>
      }
    } @else {
      <span class="photo-pending">Photo pending</span>
    }
  `,
})
export class VehiclePhoto {
  readonly url = input.required<string | null>();
  readonly description = input.required<string>();
  readonly eager = input(false);
  readonly failedSource = signal<string | null>(null);

  readonly source = computed(() => {
    const url = this.url();
    return url ? (bundledPhotos[url] ?? url) : null;
  });
}
