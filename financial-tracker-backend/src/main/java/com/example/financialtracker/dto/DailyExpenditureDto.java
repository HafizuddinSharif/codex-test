package com.example.financialtracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyExpenditureDto(
        LocalDate date,
        BigDecimal totalExpense,
        BigDecimal totalIncome
) {
}
