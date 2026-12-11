package com.mustaq888.desk;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "tickets")
public class Ticket {
    public enum Status { OPEN, IN_PROGRESS, RESOLVED }
    public enum Priority { LOW, NORMAL, HIGH }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String title;
    @Column(nullable = false, length = 2000)
    private String description;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Priority priority;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;
    @Column(nullable = false)
    private Instant createdAt;
    @Version
    private Long version;

    protected Ticket() {}

    Ticket(String title, String description, Priority priority) {
        this.title = title.strip();
        this.description = description.strip();
        this.priority = priority;
        this.status = Status.OPEN;
        this.createdAt = Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    void changeStatus(Status status) { this.status = status; }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Priority getPriority() { return priority; }
    public Status getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public Long getVersion() { return version; }
}
