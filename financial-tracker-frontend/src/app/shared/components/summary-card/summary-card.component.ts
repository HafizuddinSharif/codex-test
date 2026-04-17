import { Component, input } from '@angular/core';
import { CurrencyMyrPipe } from '../../pipes/currency-myr.pipe';

@Component({
  selector: 'app-summary-card',
  imports: [CurrencyMyrPipe],
  templateUrl: './summary-card.component.html',
  styleUrl: './summary-card.component.css'
})
export class SummaryCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly tone = input<'default' | 'income' | 'expense'>('default');
}
