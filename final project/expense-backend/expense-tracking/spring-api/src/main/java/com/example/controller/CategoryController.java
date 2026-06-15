package com.example.controller;

import com.example.model.ExpenseDtos.CategoryResponse;
import com.example.repository.CategoryRepository;
import com.example.service.MappingService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
  private final CategoryRepository categories;
  private final MappingService mapper;

  public CategoryController(CategoryRepository categories, MappingService mapper) {
    this.categories = categories;
    this.mapper = mapper;
  }

  @GetMapping
  public List<CategoryResponse> all() {
    return categories.findAll().stream().map(mapper::category).toList();
  }
}
