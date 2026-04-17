package com.example.financialtracker.store;

import com.example.financialtracker.model.Transaction;
import com.example.financialtracker.model.TransactionType;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

class InMemoryTransactionStoreTest {

    @Test
    void verifySaveAndRetrieveById() {
        InMemoryTransactionStore store = new InMemoryTransactionStore();
        Transaction transaction = sampleTransaction("1");

        store.save(transaction);

        assertTrue(store.findById("1").isPresent());
    }

    @Test
    void verifyFindAllReturnsAllSavedTransactions() {
        InMemoryTransactionStore store = new InMemoryTransactionStore();
        store.save(sampleTransaction("1"));
        store.save(sampleTransaction("2"));

        assertEquals(2, store.findAll().size());
    }

    @Test
    void verifyDeleteRemovesTheEntry() {
        InMemoryTransactionStore store = new InMemoryTransactionStore();
        store.save(sampleTransaction("1"));

        store.delete("1");

        assertTrue(store.findById("1").isEmpty());
    }

    @Test
    void verifyThreadSafetyIsNotViolated_basicConcurrentAccessCheck() throws InterruptedException {
        InMemoryTransactionStore store = new InMemoryTransactionStore();
        var executor = Executors.newFixedThreadPool(6);
        CountDownLatch latch = new CountDownLatch(100);

        for (int i = 0; i < 100; i++) {
            final int index = i;
            executor.submit(() -> {
                store.save(sampleTransaction(String.valueOf(index)));
                store.findById(String.valueOf(index));
                latch.countDown();
            });
        }

        assertTrue(latch.await(5, TimeUnit.SECONDS));
        executor.shutdownNow();
        assertEquals(100, store.findAll().size());
    }

    private Transaction sampleTransaction(String id) {
        LocalDateTime now = LocalDateTime.parse("2025-04-01T10:00:00");
        return new Transaction(id, "Title " + id, new BigDecimal("10.00"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-01"), null, now, now);
    }
}
