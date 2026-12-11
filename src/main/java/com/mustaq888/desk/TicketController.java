package com.mustaq888.desk;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tickets")
class TicketController {
    private final TicketRepository tickets;

    TicketController(TicketRepository tickets) {
        this.tickets = tickets;
    }

    record NewTicket(@NotBlank @Size(max = 120) String title,
                     @NotBlank @Size(max = 2000) String description,
                     @NotNull Ticket.Priority priority) {}

    record StatusUpdate(@NotNull Ticket.Status status, @NotNull Long version) {}

    @GetMapping
    List<Ticket> list() {
        return tickets.findAllByOrderByCreatedAtDescIdDesc();
    }

    @GetMapping("/{id}")
    Ticket get(@PathVariable long id) {
        return tickets.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
    }

    @PostMapping
    ResponseEntity<Ticket> create(@Valid @RequestBody NewTicket input) {
        Ticket ticket = tickets.save(new Ticket(input.title(), input.description(), input.priority()));
        return ResponseEntity.created(URI.create("/api/tickets/" + ticket.getId())).body(ticket);
    }

    @PatchMapping("/{id}/status")
    Ticket updateStatus(@PathVariable long id, @Valid @RequestBody StatusUpdate input) {
        Ticket ticket = get(id);
        if (!input.version().equals(ticket.getVersion())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ticket changed. Reload and try again.");
        }
        ticket.changeStatus(input.status());
        return tickets.saveAndFlush(ticket);
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail handleConcurrentUpdate() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "Ticket changed. Reload and try again.");
    }
}
