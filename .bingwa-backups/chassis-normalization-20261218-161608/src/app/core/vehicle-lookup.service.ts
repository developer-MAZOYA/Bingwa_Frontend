import { Injectable, inject } from '@angular/core';
import { DealerApi } from './dealer-api';
import type { VehicleLookupResponse } from './vehicle-lookup.model';

@Injectable({
  providedIn: 'root'
})
export class VehicleLookupService {

  private readonly api = inject(DealerApi);

  lookup(chassis: string): Promise<VehicleLookupResponse> {

    const params = new URLSearchParams({
      chassis: chassis.trim()
    });

    return this.api.request<VehicleLookupResponse>(
      '/staff/vehicles/lookup?' + params.toString()
    );
  }
}
