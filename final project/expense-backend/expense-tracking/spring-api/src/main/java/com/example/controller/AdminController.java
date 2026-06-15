package com.example.controller;

import com.example.model.Role;
import com.example.model.AuthDtos.UserResponse;
import com.example.model.ExpenseDtos.ExpenseResponse;
import com.example.repository.ExpenseRepository;
import com.example.repository.UserRepository;
import com.example.service.MappingService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
  private final UserRepository users;
  private final ExpenseRepository expenses;
  private final MappingService mapper;

  public AdminController(UserRepository users, ExpenseRepository expenses, MappingService mapper) {
    this.users = users;
    this.expenses = expenses;
    this.mapper = mapper;
  }

  @GetMapping("/users")
  public List<UserResponse> users() {
    return users.findAll().stream().filter(u -> u.getRole() != Role.ADMIN).map(mapper::user).toList();
  }

  @GetMapping("/users/{userId}/expenses")
  public List<ExpenseResponse> userExpenses(@PathVariable Long userId) {
    var user = users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    return expenses.findByUserOrderByDateDesc(user).stream().map(mapper::expense).toList();
  }

  @DeleteMapping("/users/{userId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteUser(@PathVariable Long userId) {
    var user = users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    if (user.getRole() == Role.ADMIN) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot delete admin user");
    users.delete(user);
  }

  @DeleteMapping("/users/{userId}/expenses/{expenseId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteUserExpense(@PathVariable Long userId, @PathVariable Long expenseId) {
    var expense = expenses.findById(expenseId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found"));
    if (!expense.getUser().getId().equals(userId)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expense does not belong to user");
    expenses.delete(expense);
  }
}
