import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExpenditureChartComponent } from './expenditure-chart.component';
import { vi } from 'vitest';

describe('ExpenditureChartComponent', () => {
  let fixture: ComponentFixture<ExpenditureChartComponent>;
  let component: ExpenditureChartComponent;

  beforeEach(async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as CanvasRenderingContext2D);
    await TestBed.configureTestingModule({
      imports: [ExpenditureChartComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenditureChartComponent);
    component = fixture.componentInstance;
  });

  it('Renders chart when dailyExpenditure input has data', () => {
    fixture.componentRef.setInput('dailyExpenditure', [{ date: '2025-04-17', totalExpense: 12.5, totalIncome: 100 }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('canvas')).toBeTruthy();
  });

  it('Shows empty state message when dailyExpenditure is an empty array', () => {
    fixture.componentRef.setInput('dailyExpenditure', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No expenditure data to display');
  });

  it('Maps dailyExpenditure correctly to chart labels and datasets (correct dates on X-axis, correct expense/income values)', () => {
    fixture.componentRef.setInput('dailyExpenditure', [{ date: '2025-04-17', totalExpense: 12.5, totalIncome: 100 }]);
    fixture.detectChanges();

    expect(component.chartData().labels).toEqual(['17 Apr']);
    expect(component.chartData().datasets[0].data).toEqual([12.5]);
    expect(component.chartData().datasets[1].data).toEqual([100]);
  });
});
