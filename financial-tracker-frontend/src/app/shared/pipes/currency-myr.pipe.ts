import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyMyr'
})
export class CurrencyMyrPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    const amount = typeof value === 'string' ? Number(value) : value ?? 0;
    return `RM ${Number(amount).toFixed(2)}`;
  }
}
