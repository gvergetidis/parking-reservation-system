# Parking Reservation System

A web-based parking reservation system developed as a university thesis project.  
The system allows users to find available parking spaces, make reservations, and manage their vehicles.  
The project is designed as a full-stack application with a focus on software architecture, domain-driven design, and automated testing.

## Overview

The Parking Reservation System allows registered users to:

- Create an account and authenticate using username and password
- Add and remove their vehicles
- Search for parking facilities by area
- Select a parking facility and reservation time period
- View available parking spaces
- Reserve a specific parking space for one of their vehicles
- Cancel existing reservations
- Make payments for reservations
- Receive notifications about upcoming reservations and parking expiration

Parking facilities will initially be predefined in the system. The availability of individual parking spaces will be calculated by the application based on existing reservations.

Some requirements and design decisions may evolve during development.

## Technology Stack

### Backend

- **Java**
- **Spring Boot**
- **Spring Security**
- **Spring Data JPA / Hibernate**
- **PostgreSQL**

### Frontend

- **React**

### Architecture & Design

- **Domain-Driven Design (DDD)**
- RESTful APIs
- Automated testing

### Testing

Testing will be incorporated throughout development, potentially including:

- Unit testing
- Integration testing
- REST API testing
- Repository/database testing
- End-to-end testing

The exact testing strategy and tools will be defined as the project develops.

### Payments

Payment functionality will initially be implemented using a **mock payment system**. Integration with a real payment provider may be considered later.
