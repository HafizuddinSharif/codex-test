package com.example.financialtracker.service;

import com.example.financialtracker.dto.CreateTransactionRequest;
import com.example.financialtracker.dto.TransactionListResponse;
import com.example.financialtracker.dto.UpdateTransactionRequest;
import com.example.financialtracker.exception.TransactionNotFoundException;
import com.example.financialtracker.model.Transaction;
import com.example.financialtracker.model.TransactionType;
import com.example.financialtracker.store.InMemoryTransactionStore;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private InMemoryTransactionStore store;

    private TransactionService transactionService;

    @BeforeEach
    void setUp() {
        transactionService = new TransactionService(store);
    }

    @Test
    void createTransaction_validRequest_returnsCreatedTransaction() {
        CreateTransactionRequest request = new CreateTransactionRequest("Lunch", new BigDecimal("12.50"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-17"), "Set lunch");
        when(store.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Transaction created = transactionService.createTransaction(request);

        assertNotNull(created.getId());
        assertEquals("Lunch", created.getTitle());
        assertEquals(new BigDecimal("12.50"), created.getAmount());
        assertEquals(TransactionType.EXPENSE, created.getType());
        verify(store).save(any(Transaction.class));
    }

    @Test
    void createTransaction_negativeAmount_throwsValidationException() {
        CreateTransactionRequest request = new CreateTransactionRequest("Lunch", new BigDecimal("-1.00"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-17"), null);
        assertThrows(IllegalArgumentException.class, () -> transactionService.createTransaction(request));
    }

    @Test
    void createTransaction_blankTitle_throwsValidationException() {
        CreateTransactionRequest request = new CreateTransactionRequest("  ", new BigDecimal("10.00"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-17"), null);
        assertThrows(IllegalArgumentException.class, () -> transactionService.createTransaction(request));
    }

    @Test
    void getTransactionById_existingId_returnsTransaction() {
        Transaction transaction = sampleTransaction("abc", "Salary", "5000.00", TransactionType.INCOME, "Salary", "2025-04-01");
        when(store.findById("abc")).thenReturn(Optional.of(transaction));

        Transaction result = transactionService.getTransactionById("abc");

        assertEquals("abc", result.getId());
    }

    @Test
    void getTransactionById_nonExistentId_throwsNotFoundException() {
        when(store.findById("missing")).thenReturn(Optional.empty());
        assertThrows(TransactionNotFoundException.class, () -> transactionService.getTransactionById("missing"));
    }

    @Test
    void updateTransaction_existingId_updatesAndReturnsTransaction() {
        Transaction existing = sampleTransaction("abc", "Old", "10.00", TransactionType.EXPENSE, "Food", "2025-04-01");
        when(store.findById("abc")).thenReturn(Optional.of(existing));
        when(store.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Transaction updated = transactionService.updateTransaction("abc",
                new UpdateTransactionRequest("New", new BigDecimal("20.00"), TransactionType.INCOME, "Salary", LocalDate.parse("2025-04-02"), "Updated"));

        assertEquals("New", updated.getTitle());
        assertEquals(new BigDecimal("20.00"), updated.getAmount());
        assertEquals(TransactionType.INCOME, updated.getType());
        assertEquals(existing.getCreatedAt(), updated.getCreatedAt());
    }

    @Test
    void updateTransaction_nonExistentId_throwsNotFoundException() {
        when(store.findById("missing")).thenReturn(Optional.empty());
        UpdateTransactionRequest request = new UpdateTransactionRequest("New", new BigDecimal("20.00"), TransactionType.INCOME, "Salary", LocalDate.parse("2025-04-02"), "Updated");
        assertThrows(TransactionNotFoundException.class, () -> transactionService.updateTransaction("missing", request));
    }

    @Test
    void deleteTransaction_existingId_removesFromStore() {
        when(store.existsById("abc")).thenReturn(true);

        transactionService.deleteTransaction("abc");

        verify(store).delete("abc");
    }

    @Test
    void deleteTransaction_nonExistentId_throwsNotFoundException() {
        when(store.existsById("missing")).thenReturn(false);
        assertThrows(TransactionNotFoundException.class, () -> transactionService.deleteTransaction("missing"));
    }

    @Test
    void getAllTransactions_multipleTransactions_returnsCorrectSummary() {
        when(store.findAll()).thenReturn(List.of(
                sampleTransaction("1", "Salary", "5000.00", TransactionType.INCOME, "Salary", "2025-04-01"),
                sampleTransaction("2", "Groceries", "120.50", TransactionType.EXPENSE, "Food", "2025-04-05"),
                sampleTransaction("3", "Freelance", "1500.00", TransactionType.INCOME, "Salary", "2025-04-10")
        ));

        TransactionListResponse response = transactionService.getAllTransactions();

        assertEquals(3, response.total());
        assertEquals(new BigDecimal("6500.00"), response.totalIncome());
        assertEquals(new BigDecimal("120.50"), response.totalExpense());
        assertEquals(new BigDecimal("6379.50"), response.balance());
    }

    @Test
    void getAllTransactions_multipleTransactions_returnsDailyExpenditureGroupedByDate() {
        when(store.findAll()).thenReturn(List.of(
                sampleTransaction("1", "Salary", "5000.00", TransactionType.INCOME, "Salary", "2025-04-01"),
                sampleTransaction("2", "Lunch", "12.50", TransactionType.EXPENSE, "Food", "2025-04-05"),
                sampleTransaction("3", "Groceries", "108.00", TransactionType.EXPENSE, "Food", "2025-04-05")
        ));

        TransactionListResponse response = transactionService.getAllTransactions();

        assertEquals(2, response.dailyExpenditure().size());
        assertEquals(LocalDate.parse("2025-04-01"), response.dailyExpenditure().get(0).date());
        assertEquals(new BigDecimal("5000.00"), response.dailyExpenditure().get(0).totalIncome());
        assertEquals(BigDecimal.ZERO, response.dailyExpenditure().get(0).totalExpense());
        assertEquals(new BigDecimal("120.50"), response.dailyExpenditure().get(1).totalExpense());
    }

    private Transaction sampleTransaction(String id, String title, String amount, TransactionType type, String category, String date) {
        LocalDateTime createdAt = LocalDateTime.parse("2025-04-01T10:00:00");
        return new Transaction(id, title, new BigDecimal(amount), type, category, LocalDate.parse(date), null, createdAt, createdAt);
    }
}
