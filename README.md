# Event Registration — Laboratory Work 10

A **Spring Boot** web application with an **HTML, CSS, and JavaScript** frontend for managing events (`id`, `title`, `location`) backed by **PostgreSQL 16** running in **Docker** with a persistent volume.

## Prerequisites

- **Java (JDK)** and **Gradle** (or the Gradle Wrapper)
- **Docker Engine** or **Docker Desktop**
- A web browser with DevTools and/or an HTTP client (such as `curl` or Postman)

## PostgreSQL Setup in Docker

### 1. Local Environment File (`docker.local.env`)

Create a local `docker.local.env` file in the project root (do not commit it to Git or expose credentials in screenshots or the repository):

```env
POSTGRES_DB=event_db
POSTGRES_USER=your_local_user
POSTGRES_PASSWORD=your_local_password