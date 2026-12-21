import { Injectable } from '@angular/core';
import type { VehicleLookupResponse } from './vehicle-lookup.model';

@Injectable({ providedIn: 'root' })
export class VehicleLookupService {

  async lookup(
    chassis: string,
    authorization: string
  ): Promise<VehicleLookupResponse> {

    const params = new URLSearchParams({
      chassis: chassis.trim().toUpperCase()
    });

    const response = await fetch(
      `/api/v1/staff/vehicles/lookup?${params}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: authorization
        },
        signal: AbortSignal.timeout(20000)
      }
    );

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('Please sign in as staff.');
      }

      if (response.status === 404) {
        throw new Error(
          'Vehicle not found. Enter the details manually.'
        );
      }

      throw new Error(
        'Vehicle lookup is unavailable. Please try again.'
      );
    }

    return response.json();
  }
}
