package com.example.controller;

import com.example.model.User;
import com.example.model.ExpenseDtos.CategoryTotal;
import com.example.model.ExpenseDtos.SummaryResponse;
import com.example.repository.ExpenseRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/summary")
public class SummaryController {
  private final ExpenseRepository expenses;

  public SummaryController(ExpenseRepository expenses) {
    this.expenses = expenses;
  }

  @GetMapping
  public SummaryResponse summary(@AuthenticationPrincipal User user) {
    List<CategoryTotal> totals = byCategory(user);
    BigDecimal total = totals.stream().map(CategoryTotal::total).reduce(BigDecimal.ZERO, BigDecimal::add);
    long count = expenses.countByUser(user);
    BigDecimal avg = count == 0 ? BigDecimal.ZERO : total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
    String top = totals.isEmpty() ? "N/A" : totals.get(0).category();
    return new SummaryResponse(total, user.getMonthlyIncome(), count, avg, top);
  }

  @GetMapping("/categories")
  public List<CategoryTotal> byCategory(@AuthenticationPrincipal User user) {
    return expenses.categoryTotals(user).stream()
        .map(row -> new CategoryTotal((String) row[0], (String) row[1], (BigDecimal) row[2]))
        .toList();
  }
}
