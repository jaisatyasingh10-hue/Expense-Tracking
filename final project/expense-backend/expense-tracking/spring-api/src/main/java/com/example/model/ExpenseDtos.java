package com.example.model;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ExpenseDtos {
  public record CategoryResponse(Long id, String name, String displayName, String color, String icon) {}
  public record ExpenseRequest(
      @NotBlank @Size(max = 160) String title,
      @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
      @NotBlank String category,
      @NotNull LocalDate date,
      String note) {}
  public record ExpenseResponse(
      Long id,
      String title,
      BigDecimal amount,
      String category,
      String categoryLabel,
      String categoryColor,
      LocalDate date,
      String note,
      String createdAt) {}
  public record IncomeRequest(@NotNull @DecimalMin("0.00") BigDecimal monthlyIncome) {}
  public record SummaryResponse(BigDecimal totalExpense, BigDecimal income, long transactions, BigDecimal averageExpense, String topCategory) {}
  public record CategoryTotal(String category, String label, BigDecimal total) {}
}
