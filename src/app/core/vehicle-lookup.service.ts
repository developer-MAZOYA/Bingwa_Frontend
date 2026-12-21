import { normalizeChassis } from './chassis-normalizer';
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
      chassis: normalizeChassis(chassis)
    });

    return this.api.request<VehicleLookupResponse>(
      '/staff/vehicles/lookup?' + params.toString(), 'GET', undefined, 20000
    );
  }
}
