# Frontend - Crypto Dashboard

This is the client-side application for the Cryptocurrency Dashboard, built with **React** and **Vite**.

## 🛠 Technology Stack

*   **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
*   **Styling**: [TailwindCSS](https://tailwindcss.com/)
*   **Charting**: [Recharts](https://recharts.org/)
*   **Real-time**: `socket.io-client`
*   **Testing**: [Vitest](https://vitest.dev/) + React Testing Library

## 📂 Folder Structure

*   **`src/`**: Application source code.
    *   **`components/`**: Reusable UI components (e.g., `CryptoCard`).
    *   **`hooks/`**: Custom React hooks (e.g., `useCryptoPrices` for WebSocket logic).
    *   **`utils/`**: Utility functions.
*   **`test/`**: Component and integration tests.

## 🚀 Commands

*   `npm run dev` - Start local development server (port 5173).
*   `npm run build` - Build for production.
*   `npm run test:cov` - Run tests with coverage.
