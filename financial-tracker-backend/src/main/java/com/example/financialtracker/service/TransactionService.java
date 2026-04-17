package com.example.financialtracker.service;

import com.example.financialtracker.dto.CreateTransactionRequest;
import com.example.financialtracker.dto.DailyExpenditureDto;
import com.example.financialtracker.dto.TransactionListResponse;
import com.example.financialtracker.dto.UpdateTransactionRequest;
import com.example.financialtracker.exception.TransactionNotFoundException;
import com.example.financialtracker.model.Transaction;
import com.example.financialtracker.model.TransactionType;
import com.example.financialtracker.store.InMemoryTransactionStore;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TransactionService {
    private final InMemoryTransactionStore store;

    public TransactionService(InMemoryTransactionStore store) {
        this.store = store;
    }

    @PostConstruct
    public void seedData() {
        if (!store.findAll().isEmpty()) {
            return;
        }

        createTransaction(new CreateTransactionRequest("Monthly Salary", new BigDecimal("5000.00"), TransactionType.INCOME, "Salary", LocalDate.parse("2025-04-01"), null));
        createTransaction(new CreateTransactionRequest("Groceries", new BigDecimal("120.50"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-05"), null));
        createTransaction(new CreateTransactionRequest("Grab ride to office", new BigDecimal("12.00"), TransactionType.EXPENSE, "Transport", LocalDate.parse("2025-04-07"), null));
        createTransaction(new CreateTransactionRequest("Freelance project", new BigDecimal("1500.00"), TransactionType.INCOME, "Salary", LocalDate.parse("2025-04-10"), null));
        createTransaction(new CreateTransactionRequest("Netflix subscription", new BigDecimal("54.90"), TransactionType.EXPENSE, "Entertainment", LocalDate.parse("2025-04-12"), null));
    }

    public TransactionListResponse getAllTransactions() {
        List<Transaction> data = store.findAll().stream()
                .sorted(Comparator.comparing(Transaction::getDate).reversed().thenComparing(Transaction::getCreatedAt).reversed())
                .toList();

        BigDecimal totalIncome = sumByType(data, TransactionType.INCOME);
        BigDecimal totalExpense = sumByType(data, TransactionType.EXPENSE);
        BigDecimal balance = totalIncome.subtract(totalExpense);

        return new TransactionListResponse(
                data,
                data.size(),
                totalIncome,
                totalExpense,
                balance,
                buildDailyExpenditure(data)
        );
    }

    public Transaction getTransactionById(String id) {
        return store.findById(id).orElseThrow(() -> new TransactionNotFoundException(id));
    }

    public Transaction createTransaction(CreateTransactionRequest request) {
        validateRequest(request.title(), request.amount(), request.category());

        LocalDateTime now = LocalDateTime.now();
        Transaction transaction = new Transaction(
                UUID.randomUUID().toString(),
                request.title().trim(),
                request.amount(),
                request.type(),
                request.category().trim(),
                request.date(),
                normalizeNote(request.note()),
                now,
                now
        );
        return store.save(transaction);
    }

    public Transaction updateTransaction(String id, UpdateTransactionRequest request) {
        validateRequest(request.title(), request.amount(), request.category());

        Transaction existing = getTransactionById(id);
        existing.setTitle(request.title().trim());
        existing.setAmount(request.amount());
        existing.setType(request.type());
        existing.setCategory(request.category().trim());
        existing.setDate(request.date());
        existing.setNote(normalizeNote(request.note()));
        existing.setUpdatedAt(LocalDateTime.now());
        return store.save(existing);
    }

    public void deleteTransaction(String id) {
        if (!store.existsById(id)) {
            throw new TransactionNotFoundException(id);
        }
        store.delete(id);
    }

    private void validateRequest(String title, BigDecimal amount, String category) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Title is required");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be greater than 0");
        }
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("Category is required");
        }
    }

    private String normalizeNote(String note) {
        return note == null || note.isBlank() ? null : note.trim();
    }

    private BigDecimal sumByType(List<Transaction> transactions, TransactionType type) {
        return transactions.stream()
                .filter(transaction -> transaction.getType() == type)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<DailyExpenditureDto> buildDailyExpenditure(List<Transaction> transactions) {
        Map<LocalDate, BigDecimal> expenseByDate = new LinkedHashMap<>();
        Map<LocalDate, BigDecimal> incomeByDate = new LinkedHashMap<>();

        transactions.stream()
                .sorted(Comparator.comparing(Transaction::getDate))
                .forEach(transaction -> {
                    Map<LocalDate, BigDecimal> target = transaction.getType() == TransactionType.EXPENSE ? expenseByDate : incomeByDate;
                    target.merge(transaction.getDate(), transaction.getAmount(), BigDecimal::add);
                    if (transaction.getType() == TransactionType.EXPENSE) {
                        incomeByDate.putIfAbsent(transaction.getDate(), BigDecimal.ZERO);
                    } else {
                        expenseByDate.putIfAbsent(transaction.getDate(), BigDecimal.ZERO);
                    }
                });

        List<LocalDate> dates = new ArrayList<>(expenseByDate.keySet());
        incomeByDate.keySet().stream().filter(date -> !dates.contains(date)).forEach(dates::add);
        dates.sort(Comparator.naturalOrder());

        return dates.stream()
                .map(date -> new DailyExpenditureDto(
                        date,
                        expenseByDate.getOrDefault(date, BigDecimal.ZERO),
                        incomeByDate.getOrDefault(date, BigDecimal.ZERO)
                ))
                .toList();
    }
}
