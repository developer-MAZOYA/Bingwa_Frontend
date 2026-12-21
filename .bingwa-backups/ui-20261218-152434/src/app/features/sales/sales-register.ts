import { Component, input, output } from '@angular/core';
import type { RequestCase, Sale, Vehicle } from '../../core/contracts';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'bingwa-sales-register',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './sales-register.html',
})
export class SalesRegister {
  readonly draft = input.required<{
    vehicleId: string;
    customerPhone: string;
    amount: number | null;
    requestId: string;
  }>();
  readonly stock = input.required<Vehicle[]>();
  readonly requests = input.required<RequestCase[]>();
  readonly sales = input.required<Sale[]>();
  readonly busy = input(false);
  readonly recordSale = output<void>();
}
