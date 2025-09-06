# 🚀 PFE Nexus 

A full-stack e-commerce application with Vue 3 + TypeScript frontend and ASP.NET Core backend.

![GitHub stars](https://img.shields.io/github/stars/CodeBySouhaib/pfe-nexus-client?style=social)
![GitHub forks](https://img.shields.io/github/forks/CodeBySouhaib/pfe-nexus-client?style=social)
![GitHub issues](https://img.shields.io/github/issues/CodeBySouhaib/pfe-nexus-client)
![GitHub pull requests](https://img.shields.io/github/issues-pr/CodeBySouhaib/pfe-nexus-client)

## 📋 Table of Contents
- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Frontend Setup](#frontend-setup)
  - [Backend Setup](#backend-setup)
- [API Documentation](#-api-documentation)
- [Mobile Development](#-mobile-development)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

## 🌟 Overview
PFE Nexus is a modern e-commerce platform built with scalability and performance in mind. It features a responsive Vue.js frontend with a robust ASP.NET Core backend, supporting real-time notifications, multi-language support, and cross-platform deployment capabilities.

## ✨ Features
- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control
  - Social media login integration
- **Product Management**
  - Advanced search and filtering
  - Product categorization
  - Product reviews and ratings
- **Shopping Experience**
  - Shopping cart management
  - Wishlist functionality
  - Real-time stock updates
- **Order Processing**
  - Checkout workflow
  - Payment gateway integration
  - Order history and tracking
- **Admin Dashboard**
  - Sales analytics
  - Inventory management
  - User management
- **Responsive Design**
  - Mobile-first approach
  - Cross-browser compatibility
  - Native mobile support via Capacitor
- **Internationalization**
  - Multi-language support
  - Regional pricing
  - Localized content

## 🛠 Tech Stack

### Frontend
- **Framework**: Vue 3 with Composition API
- **Language**: TypeScript
- **Build Tool**: Vite
- **State Management**: Pinia
- **Routing**: Vue Router
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Mobile**: Capacitor
- **UI Components**: Custom components with TailwindCSS
- **Charts**: Chart.js with Vue-ChartJS
- **Internationalization**: Vue-i18n
- **Notifications**: Vue-Toastification
- **Virtual Scrolling**: Vue-Virtual-Scroller

### Backend
- **Framework**: ASP.NET Core 8
- **Language**: C#
- **Database**: SQL Server/PostgreSQL
- **ORM**: Entity Framework Core
- **API**: RESTful + SignalR for real-time communication
- **Authentication**: JWT-based auth
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker

## 📂 Project Structure

### Frontend Structure
```
pfe-nexus-client/
│── src/
│   ├── assets/       # Static assets (images, fonts, etc.)
│   ├── components/   # Reusable Vue components
│   ├── composables/  # Vue 3 composition functions
│   ├── i18n/         # Internationalization setup
│   ├── layouts/      # Layout components
│   ├── locales/      # Translation files
│   ├── router/       # Vue Router configuration
│   ├── services/     # API services and utilities
│   ├── stores/       # Pinia state stores
│   ├── types/        # TypeScript type definitions
│   ├── views/        # Page components
│   └── main.ts       # Application entry point
│── public/           # Static files served directly
│── capacitor.config.ts # Capacitor configuration
│── index.html        # Main HTML file
│── package.json      # Dependencies & scripts
│── tailwind.config.js # Tailwind CSS configuration
│── vite.config.ts    # Vite configuration
│── tsconfig.json     # TypeScript configuration
```

### Backend Structure
```
pfe-nexus-api/
│── Controllers/      # API Controllers
│── Models/           # Data models
│── DTO/              # Data Transfer Objects
│── Services/         # Business logic
│── Data/             # Database context and repositories
│── Migrations/       # EF Core migrations
│── Middleware/       # Custom middleware
│── Hubs/             # SignalR hubs for real-time communication
│── Program.cs        # Application entry point
│── appsettings.json  # Configuration settings
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- .NET 8 SDK
- SQL Server/PostgreSQL
- Git

### Frontend Setup
1. **Clone the Repository**
   ```bash
   git clone https://github.com/CodeBySouhaib/pfe-nexus-client.git
   cd pfe-nexus-client
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file based on `.env.example` and set the API URL:
   ```
   VITE_API_BASE_URL=http://localhost:5055/api
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Open http://localhost:5173/ in your browser.

### Backend Setup
1. **Navigate to Backend Directory**
   ```bash
   cd ../pfe-nexus-api
   ```

2. **Restore Dependencies**
   ```bash
   dotnet restore
   ```

3. **Configure Database**
   Update `appsettings.json` with your database connection string.

4. **Apply Migrations**
   ```bash
   dotnet ef database update
   ```

5. **Run the Application**
   ```bash
   dotnet run
   ```
   API will be available at http://localhost:5055.

## 📡 API Documentation
The backend API is documented using Swagger/OpenAPI. When running the backend locally, access the documentation at:
```
http://localhost:5055/swagger
```

## 📱 Mobile Development
PFE Nexus supports mobile deployment through Capacitor.

### Setting Up Mobile Development
1. **Build the Web App**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor**
   ```bash
   npx cap sync
   ```

3. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

4. **Open in Xcode (macOS required)**
   ```bash
   npx cap open ios
   ```

## 🌐 Deployment

### Frontend Deployment
1. **Build for Production**
   ```bash
   npm run build
   ```

2. **Deploy to Hosting Service**
   The `dist` directory can be deployed to Netlify, Vercel, Firebase Hosting, or any static hosting service.

### Backend Deployment
1. **Publish the Application**
   ```bash
   dotnet publish -c Release
   ```

2. **Deploy to Cloud Service**
   Deploy to Azure App Service, AWS Elastic Beanstalk, or other cloud providers.

## 🤝 Contributing
We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure your code follows the project's coding standards and includes appropriate tests.

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

---

Built with ❤️ by [CodeBySouhaib](https://github.com/CodeBySouhaib)

