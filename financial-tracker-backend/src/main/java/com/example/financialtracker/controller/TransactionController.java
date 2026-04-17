package com.example.financialtracker.controller;

import com.example.financialtracker.dto.CreateTransactionRequest;
import com.example.financialtracker.dto.TransactionListResponse;
import com.example.financialtracker.dto.UpdateTransactionRequest;
import com.example.financialtracker.model.Transaction;
import com.example.financialtracker.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/transactions")
public class TransactionController {
    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public TransactionListResponse getAllTransactions() {
        return transactionService.getAllTransactions();
    }

    @GetMapping("/{id}")
    public Map<String, Transaction> getTransactionById(@PathVariable String id) {
        return Map.of("data", transactionService.getTransactionById(id));
    }

    @PostMapping
    public ResponseEntity<Map<String, Transaction>> createTransaction(@Valid @RequestBody CreateTransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("data", transactionService.createTransaction(request)));
    }

    @PutMapping("/{id}")
    public Map<String, Transaction> updateTransaction(@PathVariable String id, @Valid @RequestBody UpdateTransactionRequest request) {
        return Map.of("data", transactionService.updateTransaction(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable String id) {
        transactionService.deleteTransaction(id);
        return ResponseEntity.noContent().build();
    }
}
