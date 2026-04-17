import { CurrencyMyrPipe } from './currency-myr.pipe';

describe('CurrencyMyrPipe', () => {
  const pipe = new CurrencyMyrPipe();

  it('Formats 12.5 as RM 12.50', () => {
    expect(pipe.transform(12.5)).toBe('RM 12.50');
  });

  it('Formats 0 as RM 0.00', () => {
    expect(pipe.transform(0)).toBe('RM 0.00');
  });

  it('Handles large numbers correctly', () => {
    expect(pipe.transform(1234567.89)).toBe('RM 1234567.89');
  });
});
