import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import type { VehicleForm } from '../../core/contracts';
import { VehicleLookupService } from '../../core/vehicle-lookup.service';
import { InventoryWorkspace } from './inventory-workspace';

describe('Inventory chassis lookup', () => {
  it('normalizes a chassis and fills available fields without inventing a year', async () => {
    const lookup = vi.fn(async () => ({
      chassisNumber: 'ACU30-1234567',
      make: 'Toyota',
      model: 'Harrier',
      year: null,
      bodyType: 'Sport Utility Vehicle (SUV)',
      source: 'OFFLINE+LOCAL_CATALOGUE',
    }));
    await TestBed.configureTestingModule({
      imports: [InventoryWorkspace],
      providers: [{ provide: VehicleLookupService, useValue: { lookup } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(InventoryWorkspace);
    const vehicle: VehicleForm = {
      make: '', model: '', year: null, price: null, mileage: null,
      fuel: '', transmission: '', imageUrl: '', bodyType: '', description: '', instagramUrl: '',
    };
    fixture.componentRef.setInput('vehicle', vehicle);
    fixture.componentRef.setInput('entries', []);
    fixture.componentRef.setInput('bodyTypes', ['SUV', 'Sedan']);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[name=lookupChassis]');
    input.value = ' acu30 1234567 ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(lookup).toHaveBeenCalledWith('ACU30-1234567');
    expect(vehicle).toMatchObject({ make: 'Toyota', model: 'Harrier', bodyType: 'SUV', year: null });
    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain('Model-code match');
  });
});
