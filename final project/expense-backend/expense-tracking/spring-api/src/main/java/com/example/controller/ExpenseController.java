package com.example.controller;

import com.example.model.Expense;
import com.example.model.User;
import com.example.model.ExpenseDtos.ExpenseRequest;
import com.example.model.ExpenseDtos.ExpenseResponse;
import com.example.model.ExpenseDtos.IncomeRequest;
import com.example.repository.CategoryRepository;
import com.example.repository.ExpenseRepository;
import com.example.repository.UserRepository;
import com.example.service.MappingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class ExpenseController {
  private final ExpenseRepository expenses;
  private final CategoryRepository categories;
  private final UserRepository users;
  private final MappingService mapper;

  public ExpenseController(ExpenseRepository expenses, CategoryRepository categories, UserRepository users, MappingService mapper) {
    this.expenses = expenses;
    this.categories = categories;
    this.users = users;
    this.mapper = mapper;
  }

  @GetMapping("/expenses")
  public List<ExpenseResponse> list(@AuthenticationPrincipal User user) {
    return expenses.findByUserOrderByDateDesc(user).stream().map(mapper::expense).toList();
  }

  @PostMapping("/expenses")
  @ResponseStatus(HttpStatus.CREATED)
  public ExpenseResponse create(@AuthenticationPrincipal User user, @Valid @RequestBody ExpenseRequest request) {
    Expense expense = new Expense();
    apply(expense, request);
    expense.setUser(user);
    expenses.save(expense);
    return mapper.expense(expense);
  }

  @PutMapping("/expenses/{id}")
  public ExpenseResponse update(@AuthenticationPrincipal User user, @PathVariable Long id, @Valid @RequestBody ExpenseRequest request) {
    Expense expense = ownedExpense(user, id);
    apply(expense, request);
    return mapper.expense(expenses.save(expense));
  }

  @DeleteMapping("/expenses/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
    expenses.delete(ownedExpense(user, id));
  }

  @DeleteMapping("/expenses")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void clear(@AuthenticationPrincipal User user) {
    expenses.findByUserOrderByDateDesc(user).forEach(expenses::delete);
  }

  @PutMapping("/income")
  public Object updateIncome(@AuthenticationPrincipal User user, @Valid @RequestBody IncomeRequest request) {
    user.setMonthlyIncome(request.monthlyIncome());
    users.save(user);
    return java.util.Map.of("monthlyIncome", user.getMonthlyIncome());
  }

  private void apply(Expense expense, ExpenseRequest request) {
    expense.setTitle(request.title().trim());
    expense.setAmount(request.amount());
    expense.setDate(request.date());
    expense.setNote(request.note());
    expense.setCategory(categories.findByName(request.category())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown category")));
  }

  private Expense ownedExpense(User user, Long id) {
    Expense expense = expenses.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found"));
    if (!expense.getUser().getId().equals(user.getId())) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your expense");
    return expense;
  }
}
