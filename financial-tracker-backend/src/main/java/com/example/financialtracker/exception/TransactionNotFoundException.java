package com.example.financialtracker.exception;

public class TransactionNotFoundException extends RuntimeException {
    private final String transactionId;

    public TransactionNotFoundException(String transactionId) {
        super("Transaction not found");
        this.transactionId = transactionId;
    }

    public String getTransactionId() {
        return transactionId;
    }
}
