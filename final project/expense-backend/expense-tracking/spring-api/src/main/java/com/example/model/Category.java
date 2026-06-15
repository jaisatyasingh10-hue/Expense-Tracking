package com.example.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "categories")
public class Category {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, unique = true, length = 80)
  private String name;
  @Column(name = "display_name", nullable = false, length = 120)
  private String displayName;
  @Column(nullable = false, length = 20)
  private String color;
  @Column(length = 16)
  private String icon;
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt = Instant.now();

  public Long getId() { return id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getDisplayName() { return displayName; }
  public void setDisplayName(String displayName) { this.displayName = displayName; }
  public String getColor() { return color; }
  public void setColor(String color) { this.color = color; }
  public String getIcon() { return icon; }
  public void setIcon(String icon) { this.icon = icon; }
}
