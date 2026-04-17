package com.example.financialtracker.dto;

import com.example.financialtracker.model.Transaction;

import java.math.BigDecimal;
import java.util.List;

public record TransactionListResponse(
        List<Transaction> data,
        int total,
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal balance,
        List<DailyExpenditureDto> dailyExpenditure
) {
}
