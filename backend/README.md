# Backend - Crypto Dashboard

This is the server-side application for the Cryptocurrency Dashboard, built with **NestJS**.

## 🛠 Technology Stack

*   **Framework**: [NestJS](https://nestjs.com/) (Node.js)
*   **Database**: SQLite with [Prisma ORM](https://www.prisma.io/)
*   **Real-time**: [Socket.io](https://socket.io/) (Gateway)
*   **External API**: Finnhub WebSocket
*   **Testing**: Jest

## 📂 Folder Structure

*   **`src/`**: Core application source code.
    *   **`finnhub/`**: Service handling the WebSocket connection to Finnhub.
    *   **`gateway/`**: WebSocket gateway for frontend clients.
    *   **`prisma/`**: Database service and schema definitions.
*   **`test/`**: Unit and End-to-End (E2E) tests.
    *   **`unit/`**: Unit tests for services and controllers.

## 🚀 Commands

*   `npm run start:dev` - Run in development mode (watch).
*   `npm run test` - Run unit tests.
*   `npx prisma migrate deploy` - Apply database migrations.
