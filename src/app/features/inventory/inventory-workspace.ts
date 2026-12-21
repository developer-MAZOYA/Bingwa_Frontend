import { normalizeChassis } from '../../core/chassis-normalizer';
import { VehicleLookupService } from '../../core/vehicle-lookup.service';
import type { VehicleLookupResponse } from '../../core/vehicle-lookup.model';
import { Component, input, output, inject, signal } from '@angular/core';
import type { SocialPost, Vehicle, VehicleForm } from '../../core/contracts';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'bingwa-inventory-workspace',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './inventory-workspace.html',
})
export class InventoryWorkspace {

  private readonly lookupService = inject(VehicleLookupService);

  readonly chassisNumber = signal('');
  readonly lookupBusy = signal(false);
  readonly lookupMessage = signal('');
  readonly lookupFailed = signal(false);
  readonly lookupResult = signal<VehicleLookupResponse | null>(null);

  updateChassis(value: string): void {
    this.chassisNumber.set(value);
    this.lookupMessage.set('');
    this.lookupResult.set(null);
  }

  async searchChassis(): Promise<void> {
    if (this.busy() || this.lookupBusy()) return;
    const chassis = normalizeChassis(this.chassisNumber());
    this.updateChassis(chassis);
    if (!/^(?=.*[A-Z0-9])[A-Z0-9-]{5,40}$/.test(chassis)) {
      this.lookupFailed.set(true);
      this.lookupMessage.set('Enter a valid chassis number or VIN.');
      return;
    }

    const form = this.vehicle();
    const editing = this.editing();
    const isCurrent = () => form === this.vehicle() && editing === this.editing()
      && chassis === this.chassisNumber();
    this.lookupBusy.set(true);
    this.lookupFailed.set(false);

    try {
      const result = await this.lookupService.lookup(chassis);
      if (!isCurrent()) return;
      if (result.make) form.make = result.make;
      if (result.model) form.model = result.model;
      if (result.year) form.year = result.year;
      if (result.fuel) form.fuel = result.fuel;
      if (result.transmission) form.transmission = result.transmission;

      if (result.bodyType) {
        const body = result.bodyType.toLowerCase();
        const matched = this.bodyTypes().find(type => type.toLowerCase() === body)
          ?? this.bodyTypes().find(type => type.toLowerCase() === body.split('/')[0].trim())
          ?? (body.includes('sport utility') ? 'SUV' : undefined);
        if (matched && this.bodyTypes().includes(matched)) form.bodyType = matched;
      }

      this.lookupResult.set(result);
      const source = result.source;
      this.lookupMessage.set(
        source.startsWith('OFFLINE') || source === 'LOCAL_CATALOGUE'
          ? 'Model-code match from the local catalogue. Confirm the year and specifications from the vehicle documents.'
          : source.includes('PARTIAL')
            ? 'Partial chassis match. Review the available details and confirm any missing specifications.'
            : 'Available specifications filled in. Review them before saving the vehicle.',
      );
    } catch (error) {
      if (!isCurrent()) return;
      this.lookupFailed.set(true);
      this.lookupMessage.set(error instanceof Error ? error.message : 'Vehicle lookup failed.');
    } finally {
      this.lookupBusy.set(false);
    }
  }

  readonly vehicle = input.required<VehicleForm>();
  readonly entries = input.required<Vehicle[]>();
  readonly showroomVideos = input<SocialPost[]>([]);
  readonly editing = input<string | null>(null);
  readonly busy = input(false);
  readonly bodyTypes = input.required<string[]>();
  readonly listingFilter = input('');
  readonly save = output<void>();
  readonly cancel = output<void>();
  readonly filterChange = output<string>();
  readonly edit = output<Vehicle>();
  readonly photo = output<{ id: string; event: Event }>();
  readonly sale = output<Vehicle>();
  readonly visibility = output<{ id: string; status: string }>();

  hasShowroomVideo(id: string | null | undefined): boolean {
    return this.showroomVideos().some(post => post.id === id);
  }

  status(value: string): string {
    return value.replaceAll('_', ' ').toLowerCase();
  }
}
