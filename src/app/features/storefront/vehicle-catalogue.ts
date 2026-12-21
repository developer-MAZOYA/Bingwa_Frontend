import { VehiclePhoto } from './vehicle-photo';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import type { StockFilters, Vehicle } from '../../core/contracts';

@Component({
  selector: 'bingwa-vehicle-catalogue',
  imports: [VehiclePhoto, FormsModule, CurrencyPipe, DecimalPipe],
  templateUrl: './vehicle-catalogue.html',
})
export class VehicleCatalogue {
  readonly filters = input.required<StockFilters>();
  readonly vehicles = input.required<Vehicle[]>();
  readonly resultsPage = input.required<number>();
  readonly bodyTypes = input.required<string[]>();
  readonly popularMakes = input.required<string[]>();
  readonly busy = input(false);
  readonly failed = input(false);
  readonly staff = input(false);
  readonly savedIds = input.required<string[]>();

  readonly search = output<number>();
  readonly clear = output<void>();
  readonly quickFilter = output<{ key: 'make' | 'bodyType'; value: string }>();
  readonly viewVehicle = output<Vehicle>();
  readonly saveVehicle = output<Vehicle>();
}
