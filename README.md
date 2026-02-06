# DeskFlow

DeskFlow is a modern, interactive workspace management system designed to streamline office desk bookings, team collaboration, and occupancy tracking. It features a responsive floor plan editor, real-time booking updates, and a comprehensive admin dashboard.

## 🚀 About The Project

Managing a hybrid office shouldn't be complicated. DeskFlow replaces spreadsheet-based tracking with a visual, intuitive interface where employees can book desks in seconds. Whether you need a quiet corner for deep work or a cluster of desks for a team sprint, DeskFlow handles the logistics so you can focus on the work.

We built this project to solve the "where do I sit today?" problem with a focus on user experience and architectural cleaniness.

### Key Features

*   **Interactive Floor Plan**: A drag-and-drop enabled canvas (built with Konva.js) that allows admins to design office layouts and users to visually select desks.
*   **Real-Time Updates**: powered by SignalR, desk availability statuses update instantly across all connected clients without refreshing.
*   **Flexible Booking Options**:
    *   **Single Booking**: Grab a desk for the day.
    *   **Recurring Bookings**: Reserve your favorite spot for specific days every week.
    *   **Team Booking**: Managers can select and book multiple desks at once for their entire team.
*   **QR Code Check-in**: Secure your reservation by scanning a physical QR code at the desk upon arrival.
*   **Smart Auto-Cancellation**: A background service monitors check-ins and automatically frees up desks if a user is a "no-show" after 15 minutes.
*   **Admin Dashboard**: Data-driven insights into office occupancy trends, popular desks, and user stats via interactive charts.
*   **Role-Based Access**: Distinct interfaces and capabilities for standard Employees vs. Administrators.

## 🛠 Technology Stack

DeskFlow relies on a robust, type-safe stack designed for scalability and maintainability.

### Backend (API)
*   **.NET 8**: The core framework, utilizing ASP.NET Core Web API.
*   **Entity Framework Core**: ORM for database interactions.
*   **Clean Architecture**: Separation of concerns into Domain, Application, Infrastructure, and API layers to ensure testability and independence.
*   **SignalR**: For real-time bi-directional communication.
*   **Background Services**: Hosted services for periodic tasks like auto-cancellation.

### Frontend
*   **React 18**: Component-based UI library.
*   **TypeScript**: Application logic is written in strict TypeScript for reliability.
*   **Vite**: Next-generation frontend tooling for instant server start.
*   **Tailwind CSS**: Utility-first CSS framework for rapid, responsive UI design.
*   **Konva / React-Konva**: High-performance 2D canvas library for the interactive map features.
*   **Zustand**: Lightweight global state management.
*   **Recharts**: Composable charting library for the admin analytics.

## 🏗 Architecture

The backend follows the **Clean Architecture** principles:

1.  **Domain**: Contains enterprise logic and entities (`Booking`, `Desk`, `User`). No external dependencies.
2.  **Application**: Business logic types (`Commands`, `Queries`, `Validators`) using the Mediator pattern.
3.  **Infrastructure**: Implementation of interfaces (SQL Database, Email services, File systems).
4.  **API**: The entry point, containing Controllers and Middleware.

## 🏁 Getting Started

Follow these steps to get a local copy up and running.

### Prerequisites
*   Node.js (v18 or later)
*   .NET 8 SDK
*   SQL Server (LocalDB or full instance)

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/deskflow.git
    cd deskflow
    ```

2.  **Setup the Backend**
    Navigate to the API folder:
    ```bash
    cd DeskFlow-BackEnd/src/DeskFlow.API
    ```
    Update the database (this applies migrations and seeds initial data):
    ```bash
    dotnet ef database update
    ```
    Run the server:
    ```bash
    dotnet watch run
    ```
    The API should now be running on `http://localhost:5126` (or similar, check logs).

3.  **Setup the Frontend**
    Open a new terminal and navigate to the frontend folder:
    ```bash
    cd DeskFlow-FrontEnd
    ```
    Install dependencies:
    ```bash
    npm install
    ```
    Start the development server:
    ```bash
    npm run dev
    ```

4.  **Access the App**
    Open your browser and navigate to `http://localhost:5173`.
    *   **Admin Login**: `admin@deskflow.com` / `Admin123!` (Default seeded credentials)

## 📱 Mobile Support

DeskFlow is fully responsive. The sidebar adapts to a hamburger menu on smaller screens, and the interactive floor plan remains usable via touch controls, making it easy to book a desk on the go.

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
