import { VehicleLookupService } from '../../core/vehicle-lookup.service';
import type { VehicleLookupResponse } from '../../core/vehicle-lookup.model';
import { Component, input, output, inject, signal } from '@angular/core';
import type { Vehicle, VehicleForm } from '../../core/contracts';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'bingwa-inventory-workspace',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './inventory-workspace.html',
})
export class InventoryWorkspace {

  private readonly lookupService = inject(VehicleLookupService);

  readonly lookupAuthorization = input('');
  readonly chassisNumber = signal('');
  readonly lookupBusy = signal(false);
  readonly lookupMessage = signal('');
  readonly lookupFailed = signal(false);
  readonly lookupResult = signal<VehicleLookupResponse | null>(null);

  async searchChassis(): Promise<void> {

    const chassis = this.chassisNumber().trim();

    if (!chassis || this.lookupBusy()) return;

    const currentForm = this.vehicle();
    const currentEditing = this.editing();

    this.lookupBusy.set(true);
    this.lookupFailed.set(false);
    this.lookupMessage.set('');
    this.lookupResult.set(null);

    try {
      const result = await this.lookupService.lookup(
        chassis,
        this.lookupAuthorization()
      );

      if (
        currentForm !== this.vehicle() ||
        currentEditing !== this.editing() ||
        chassis !== this.chassisNumber().trim()
      ) {
        return;
      }

      const form = this.vehicle();

      if (result.make) form.make = result.make;
      if (result.model) form.model = result.model;
      if (result.year) form.year = result.year;
      if (result.fuel) form.fuel = result.fuel;
      if (result.transmission) {
        form.transmission = result.transmission;
      }

      if (result.bodyType) {
        const matchedType = this.bodyTypes().find(
          type => type.toLowerCase() ===
                  result.bodyType?.toLowerCase()
        );

        if (matchedType) form.bodyType = matchedType;
      }

      this.lookupResult.set(result);

      this.lookupMessage.set(
        'Vehicle found. Review the specifications and complete the remaining fields.'
      );

    } catch (error) {

      this.lookupFailed.set(true);

      this.lookupMessage.set(
        error instanceof Error
          ? error.message
          : 'Vehicle lookup failed.'
      );

    } finally {
      this.lookupBusy.set(false);
    }
  }


  readonly vehicle = input.required<VehicleForm>();
  readonly entries = input.required<Vehicle[]>();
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

  status(value: string): string {
    return value.replaceAll('_', ' ').toLowerCase();
  }
}
