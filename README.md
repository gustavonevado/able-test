# Cryptocurrency Dashboard Monorepo 🚀

Hey there! Welcome to the **Cryptocurrency Dashboard** project. This is a robust, real-time system designed to track crypto prices (ETH/USDC, ETH/USDT, ETH/BTC) using Finnhub's WebSocket API. We've built this with a "reliable first" mindset, using strict TypeScript and SOLID principles.

## 🏗 Architecture

We're using a Monorepo structure with Docker orchestration:

*   **Backend (`/backend`)**: NestJS app acting as the data aggregator and proxy. It handles the Finnhub connection, processes data (hourly averages), and uses Prisma/SQLite for persistence.
*   **Frontend (`/frontend`)**: React + Vite + TailwindCSS app. It connects to the backend via Socket.io to display real-time prices and charts.
*   **DevOps**: Docker Compose to spin everything up with one command.

## � Project Structure

Here's a quick map of the repository:

*   **`backend/`**: The NestJS server.
    *   `src/finnhub/`: Handles connecting to the 3rd-party WebSocket API.
    *   `src/gateway/`: Manages the Socket.IO connection to the frontend.
    *   `src/prisma/`: Database ORM (SQLite) and schema (`schema.prisma`).
    *   `test/`: Unit and E2E tests.
*   **`frontend/`**: The React + Vite application.
    *   `src/components/`: Reusable UI blocks (e.g., `CryptoCard`).
    *   `src/hooks/`: Custom hooks for logic (e.g., `useCryptoPrices`).
    *   `test/`: Component tests.
*   **`shared/`**: Common code shared between frontend and backend (e.g., constants, types).
*   **`.agent/`**: Internal workflows and documentation for AI Assistance.

## �🛠 Prerequisites

Before you start, make sure you have these installed:

*   **Node.js**: (Latest LTS recommended) - *Looks like you might need to install this!*
*   **Docker & Docker Compose**: For running the containerized stack.
*   **Finnhub API Key**: You'll need a free API key from [Finnhub.io](https://finnhub.io/).

## 🧪 Running Tests

We prioritize code quality. Here is how to run the test suites:

*   **Backend Tests** (Unit):
    ```bash
    cd backend
    npm run test
    ```
*   **Frontend Tests** (Component/E2E):
    ```bash
    cd frontend
    npm run test:cov
    ```

## 🚀 Quick Start

1.  **Clone & Setup**:
    ```bash
    git clone <repo-url>
    cd able-test
    ```

2.  **Environment Variables (.env)**:
    You need a Finnhub API Key (get it free from [Finnhub.io](https://finnhub.io/)).

    *   **For Docker usage**: Create a `.env` file in the **root** folder (`able-test/.env`):
        ```env
        FINNHUB_API_KEY=your_key_here
        ```
    *   **For Local usage**: Create a `.env` file in the **backend** folder (`able-test/backend/.env`):
        ```env
        FINNHUB_API_KEY=your_key_here
        DATABASE_URL="file:./dev.db"
        ```

3.  **Run with Docker**:
    The easiest way to see it functionality:
    ```bash
    # Create the necessary .env file in the root directory or backend
    # Make sure FINNHUB_API_KEY is defined in .env
    
    docker-compose up --build
    ```
    This will start:
    *   **Frontend**: [http://localhost:8080](http://localhost:8080)
    *   **Backend**: [http://localhost:3000](http://localhost:3000)

4.  **Running Locally (Manual)**:
    If you prefer running without Docker:
    *   **Backend**:
        ```bash
        cd backend
        npm install
        npx prisma migrate deploy  # Ensure DB is created
        npm run start:dev
        ```
    *   **Frontend**:
        ```bash
        cd frontend
        npm install
        npm run dev
        ```
        (Frontend will normally run on port 5173 locally)

4.  **Local Development**:
    If you want to hack on the code:
    *   **Backend**: `cd backend` -> `npm install` -> `npm run start:dev`
    *   **Frontend**: `cd frontend` -> `npm install` -> `npm run dev`

## 🧠 Design Decisions

*   **SQLite**: We chose SQLite for simplicity and portability for this review. It's file-based and requires no extra container configuration.
*   **Throttling & Performance**:
    *   **The Problem ("Firehose Effect")**: High-frequency crypto trading pairs can generate dozens of updates per second. Persisting every single tick to a file-based database like SQLite causes locking issues and timeouts.
    *   **The Solution**: We implemented a split strategy:
        1.  **UI Updates**: The frontend receives **real-time** updates via WebSocket (no lag).
        2.  **Database Writes**: Updates are throttled/sampled to persistent storage at a rate of **1 write per second per symbol**. This prevents `SQLITE_BUSY` errors while maintaining sufficient resolution for hourly averages.
        3.  **Concurrency**: We enabled SQLite **WAL (Write-Ahead Logging)** mode to further improve concurrent read/write performance.
*   **Resilience**: The backend includes exponential backoff strategies for the WebSocket connection to ensure we stay online even if the API hiccups.
    *   *See implementation in:* `backend/src/finnhub/finnhub.service.ts` (Method: `retryConnection`)


