package kz.iitu.registration.controller;

import kz.iitu.registration.model.EventInfo;
import kz.iitu.registration.service.EventService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class RegistrationController {

    private final EventService eventService;

    @Value("${app.course:Web Technologies}")
    private String course;

    @Value("${app.semester:3}")
    private String semester;

    public RegistrationController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/hello")
    public Map<String, String> hello() {
        return Map.of("message", eventService.getWelcomeMessage());
    }

    @GetMapping("/events")
    public List<EventInfo> getEvents() {
        return eventService.getAllEvents();
    }

    @GetMapping("/info")
    public Map<String, String> getInfo() {
        return Map.of(
                "course", course,
                "semester", semester
        );
    }

    @GetMapping("/events/{id}")
    public ResponseEntity<?> getEventById(@PathVariable int id) {
        EventInfo event = eventService.getEventById(id);
        if (event != null) {
            return ResponseEntity.ok(event);
        }
        return ResponseEntity.status(404).body(Map.of("error", "Event with ID " + id + " not found"));
    }

    @PostMapping("/events")
    public ResponseEntity<?> createEvent(@RequestBody Map<String, Object> body) {
        String title = body.get("title") != null ? body.get("title").toString().trim() : "";
        String location = body.get("location") != null ? body.get("location").toString().trim() : "";

        if (title.isEmpty() || location.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Title and location must not be blank"));
        }

        EventInfo created = eventService.createEvent(title, location);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable int id, @RequestBody Map<String, Object> body) {
        String title = body.get("title") != null ? body.get("title").toString().trim() : "";
        String location = body.get("location") != null ? body.get("location").toString().trim() : "";

        if (title.isEmpty() || location.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Title and location must not be blank"));
        }

        return eventService.updateEvent(id, title, location)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "Event with ID " + id + " not found")));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable int id) {
        boolean deleted = eventService.deleteEvent(id);
        if (deleted) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.status(404).body(Map.of("error", "Event with ID " + id + " not found"));
    }
}