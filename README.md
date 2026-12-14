# Support Desk

Java portfolio project demonstrating REST API design, validation, persistence and optimistic locking.

[Developer portfolio](https://github.com/mustaq888) · [Source repository](https://github.com/mustaq888/support-desk)

## Project documentation

A support ticket queue for a Java Full Stack portfolio. Create tickets with a priority, search or filter the queue, and update ticket status. The Spring Boot API validates requests and uses optimistic locking to reject stale status updates.

## Run locally

Use Java 21 and Maven 3.9.

```sh
mvn clean package
java -jar target/support-desk-1.0.0.jar
```

Open http://localhost:8080. The server binds to localhost and stores tickets in an H2 file under `data/`. To use a provisioned MySQL database, set `DESK_DATABASE_URL` to its JDBC URL and supply `DESK_DATABASE_USER` and `DESK_DATABASE_PASSWORD`. The local API has no accounts or access control and is designed for local portfolio evaluation.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| GET | /api/tickets | Lists tickets newest first |
| GET | /api/tickets/{id} | Reads one ticket |
| POST | /api/tickets | Creates an open ticket from title, description, and priority |
| PATCH | /api/tickets/{id}/status | Updates status using the ticket version |

Priorities are LOW, NORMAL, and HIGH. Statuses are OPEN, IN_PROGRESS, and RESOLVED. A successful create returns 201, invalid input returns 400, unknown IDs return 404, and a stale update returns 409.

## Vercel demo

[Open the live Support Desk demo](https://support-desk-zeta-five.vercel.app/).

Import the repository in Vercel using its root directory and the included `vercel.json`. Vercel serves the static web interface, where demo tickets are stored in the visitor's browser. Run the Java application locally to see the same interface use the Spring Boot API and relational database.

## Verification scope

Vercel production build status was READY on December 14, 2026. A ready frontend build does not by itself establish every feature or external service is operational.
