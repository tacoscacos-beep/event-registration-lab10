package kz.iitu.registration.service;

import jakarta.annotation.PostConstruct;
import kz.iitu.registration.model.EventInfo;
import kz.iitu.registration.repository.EventRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @PostConstruct
    public void initData() {
        if (eventRepository.count() == 0) {
            eventRepository.saveAll(List.of(
                    new EventInfo("Web Design Workshop", "Hall A"),
                    new EventInfo("JavaScript Quiz", "Lab 302"),
                    new EventInfo("IT Career Talk", "Main Auditorium")
            ));
        }
    }

    public String getWelcomeMessage() {
        return "Welcome to the Event Registration API";
    }

    public List<EventInfo> getAllEvents() {
        return eventRepository.findAll();
    }

    public EventInfo getEventById(int id) {
        return eventRepository.findById(id).orElse(null);
    }

    public EventInfo createEvent(String title, String location) {
        EventInfo event = new EventInfo(title.trim(), location.trim());
        return eventRepository.save(event);
    }

    public Optional<EventInfo> updateEvent(int id, String title, String location) {
        return eventRepository.findById(id).map(existing -> {
            existing.setTitle(title.trim());
            existing.setLocation(location.trim());
            return eventRepository.save(existing);
        });
    }

    public boolean deleteEvent(int id) {
        if (!eventRepository.existsById(id)) {
            return false;
        }
        eventRepository.deleteById(id);
        return true;
    }
}