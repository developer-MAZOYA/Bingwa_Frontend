import { Component, input, output } from '@angular/core';

@Component({
  selector: 'bingwa-buying-guide',
  imports: [],
  templateUrl: './buying-guide.html',
})
export class BuyingGuide {
  readonly staff = input(false);
  readonly inquiry = output<'IMPORT' | 'FINANCING'>();
  readonly trackRequest = output<void>();
}
