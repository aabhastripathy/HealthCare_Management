# MediMeet Backend

This is the backend service for the MediMeet Healthcare Appointment Management System.
Built with **Spring Boot** and **MySQL**.

## Prerequisites

- **Java 17** or higher
- **MySQL** Database running on `localhost:3306`

## Database Setup

1. Open your MySQL client (workbench or command line).
2. Create the database:
   ```sql
   CREATE DATABASE medimeet;
   ```
3. The application is configured with the `aabhas` profile which expects:
   - **Username**: `root`
   - **Password**: `08520`

   If your credentials differ, update `src/main/resources/application-aabhas.properties`.

## How to Run

1. Open a terminal in the project root.
2. Run using the Maven Wrapper:
   
   **Windows (Command Prompt / PowerShell):**
   ```powershell
   ./mvnw.cmd spring-boot:run
   ```

   **Mac / Linux:**
   ```bash
   ./mvnw spring-boot:run
   ```

3. The application will start on **port 8000**.
