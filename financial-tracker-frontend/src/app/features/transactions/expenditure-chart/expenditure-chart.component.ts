import { Component, computed, input } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { DailyExpenditure } from '../../../core/models/transaction.model';

@Component({
  selector: 'app-expenditure-chart',
  imports: [BaseChartDirective],
  templateUrl: './expenditure-chart.component.html',
  styleUrl: './expenditure-chart.component.css'
})
export class ExpenditureChartComponent {
  readonly dailyExpenditure = input<DailyExpenditure[]>([]);

  readonly chartData = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.dailyExpenditure().map((item) =>
      new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date(item.date))
    ),
    datasets: [
      {
        label: 'Expense',
        data: this.dailyExpenditure().map((item) => item.totalExpense),
        backgroundColor: '#c2410c',
        borderRadius: 8
      },
      {
        label: 'Income',
        data: this.dailyExpenditure().map((item) => item.totalIncome),
        backgroundColor: '#15803d',
        borderRadius: 8
      }
    ]
  }));

  readonly chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        ticks: {
          callback: (value) => `RM ${value}`
        }
      }
    },
    plugins: {
      legend: {
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          title: (items) => {
            const index = items[0]?.dataIndex ?? 0;
            return this.dailyExpenditure()[index]?.date ?? '';
          },
          label: (item) => `${item.dataset.label}: RM ${Number(item.parsed.y).toFixed(2)}`
        }
      }
    }
  };
}
