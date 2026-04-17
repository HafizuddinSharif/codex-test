package com.example.financialtracker.store;

import com.example.financialtracker.model.Transaction;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class InMemoryTransactionStore {
    private final ConcurrentHashMap<String, Transaction> transactions = new ConcurrentHashMap<>();

    public Transaction save(Transaction transaction) {
        transactions.put(transaction.getId(), transaction);
        return transaction;
    }

    public Optional<Transaction> findById(String id) {
        return Optional.ofNullable(transactions.get(id));
    }

    public List<Transaction> findAll() {
        return transactions.values().stream().toList();
    }

    public void delete(String id) {
        transactions.remove(id);
    }

    public boolean existsById(String id) {
        return transactions.containsKey(id);
    }

    public void clear() {
        transactions.clear();
    }
}
