package com.example.financialtracker.controller;

import com.example.financialtracker.dto.CreateTransactionRequest;
import com.example.financialtracker.dto.DailyExpenditureDto;
import com.example.financialtracker.dto.TransactionListResponse;
import com.example.financialtracker.dto.UpdateTransactionRequest;
import com.example.financialtracker.exception.GlobalExceptionHandler;
import com.example.financialtracker.exception.TransactionNotFoundException;
import com.example.financialtracker.model.Transaction;
import com.example.financialtracker.model.TransactionType;
import com.example.financialtracker.service.TransactionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(TransactionController.class)
@Import(GlobalExceptionHandler.class)
class TransactionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TransactionService transactionService;

    @Test
    void postTransactions_201WithValidBody() throws Exception {
        Transaction transaction = sampleTransaction("1");
        when(transactionService.createTransaction(any(CreateTransactionRequest.class))).thenReturn(transaction);

        mockMvc.perform(post("/api/v1/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validPayload())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value("1"));
    }

    @Test
    void postTransactions_400WithMissingRequiredFields() throws Exception {
        mockMvc.perform(post("/api/v1/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":12.50}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"));
    }

    @Test
    void postTransactions_400WithAmountZero() throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>(validPayload());
        payload.put("amount", 0);

        mockMvc.perform(post("/api/v1/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.amount").exists());
    }

    @Test
    void getTransactions_200WithListAndSummary() throws Exception {
        when(transactionService.getAllTransactions()).thenReturn(new TransactionListResponse(
                List.of(sampleTransaction("1")),
                1,
                new BigDecimal("100.00"),
                new BigDecimal("10.00"),
                new BigDecimal("90.00"),
                List.of(new DailyExpenditureDto(LocalDate.parse("2025-04-17"), new BigDecimal("10.00"), new BigDecimal("100.00")))
        ));

        mockMvc.perform(get("/api/v1/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.balance").value(90.00));
    }

    @Test
    void getTransactionsId_200ForExistingId() throws Exception {
        when(transactionService.getTransactionById("1")).thenReturn(sampleTransaction("1"));

        mockMvc.perform(get("/api/v1/transactions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value("1"));
    }

    @Test
    void getTransactionsId_404ForNonExistentId() throws Exception {
        when(transactionService.getTransactionById("missing")).thenThrow(new TransactionNotFoundException("missing"));

        mockMvc.perform(get("/api/v1/transactions/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Transaction not found"));
    }

    @Test
    void putTransactionsId_200WithValidUpdate() throws Exception {
        when(transactionService.updateTransaction(any(), any(UpdateTransactionRequest.class))).thenReturn(sampleTransaction("1"));

        mockMvc.perform(put("/api/v1/transactions/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validPayload())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value("1"));
    }

    @Test
    void putTransactionsId_404ForNonExistentId() throws Exception {
        when(transactionService.updateTransaction(any(), any(UpdateTransactionRequest.class)))
                .thenThrow(new TransactionNotFoundException("missing"));

        mockMvc.perform(put("/api/v1/transactions/missing")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validPayload())))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteTransactionsId_204ForExistingId() throws Exception {
        doNothing().when(transactionService).deleteTransaction("1");

        mockMvc.perform(delete("/api/v1/transactions/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteTransactionsId_404ForNonExistentId() throws Exception {
        doThrow(new TransactionNotFoundException("missing")).when(transactionService).deleteTransaction("missing");

        mockMvc.perform(delete("/api/v1/transactions/missing"))
                .andExpect(status().isNotFound());
    }

    private Map<String, Object> validPayload() {
        return Map.of(
                "title", "Lunch",
                "amount", 12.50,
                "type", "EXPENSE",
                "category", "Food",
                "date", "2025-04-17",
                "note", "Set lunch"
        );
    }

    private Transaction sampleTransaction(String id) {
        LocalDateTime now = LocalDateTime.parse("2025-04-17T10:30:00");
        return new Transaction(id, "Lunch", new BigDecimal("12.50"), TransactionType.EXPENSE, "Food", LocalDate.parse("2025-04-17"), "Set lunch", now, now);
    }
}
