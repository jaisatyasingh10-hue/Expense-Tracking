package com.example.repository;

import com.example.model.Expense;
import com.example.model.User;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
  List<Expense> findByUserOrderByDateDesc(User user);
  List<Expense> findByUserAndDateBetweenOrderByDateDesc(User user, LocalDate start, LocalDate end);
  long countByUser(User user);

  @Query("""
    select e.category.name, e.category.displayName, sum(e.amount)
    from Expense e
    where e.user = :user
    group by e.category.name, e.category.displayName
    order by sum(e.amount) desc
  """)
  List<Object[]> categoryTotals(User user);
}
