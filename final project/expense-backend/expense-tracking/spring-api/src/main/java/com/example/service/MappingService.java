package com.example.service;

import com.example.model.Category;
import com.example.model.Expense;
import com.example.model.User;
import com.example.model.AuthDtos.UserResponse;
import com.example.model.ExpenseDtos.CategoryResponse;
import com.example.model.ExpenseDtos.ExpenseResponse;
import org.springframework.stereotype.Service;

@Service
public class MappingService {
  public UserResponse user(User user) {
    return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), user.getCreatedAt().toString());
  }

  public CategoryResponse category(Category category) {
    return new CategoryResponse(category.getId(), category.getName(), category.getDisplayName(), category.getColor(), category.getIcon());
  }

  public ExpenseResponse expense(Expense expense) {
    return new ExpenseResponse(
        expense.getId(),
        expense.getTitle(),
        expense.getAmount(),
        expense.getCategory().getName(),
        expense.getCategory().getDisplayName(),
        expense.getCategory().getColor(),
        expense.getDate(),
        expense.getNote(),
        expense.getCreatedAt().toString());
  }
}
