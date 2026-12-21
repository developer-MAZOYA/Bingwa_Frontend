import { Component, input, output } from '@angular/core';
import type { Vehicle, VehicleForm } from '../../core/contracts';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'bingwa-inventory-workspace',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './inventory-workspace.html',
})
export class InventoryWorkspace {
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
