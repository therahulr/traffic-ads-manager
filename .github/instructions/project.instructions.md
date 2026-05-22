# Project Context
Project Name: Traffic & Ads Manager
Stack: React, Node.js, Express, PostgreSQL, Socket.io, Google Analytics API.
Goal: Build a scalable, production-ready real-time dashboard.

# General Coding Standards
- Write clean, modular, and self-documenting code. 
- Avoid unnecessary abstractions; keep the architecture simple and direct.
- Prioritize testability: write functions that are easily unit-testable.
- Implement comprehensive error handling and structured logging for all API routes and background processes.
- Use async/await over promises. Never use `.then()/.catch()` chains.

# Frontend Rules (React)
- Use functional components and React Hooks exclusively. No class components.
- Keep components small and focused on a single responsibility.
- Use standard ES6+ syntax (arrow functions, destructuring, template literals).
- Separate API fetching logic from UI components (use custom hooks or a service layer).
- When generating UI components, use a clean, modern admin dashboard layout (semantic HTML5 elements).

# Backend Rules (Node.js/Express)
- Follow standard MVC (Model-View-Controller) or route-controller-service architecture.
- Keep controllers thin: extract business logic and GA4 API interactions into dedicated service files.
- Validate all incoming request payloads before processing.
- Implement central error handling middleware.
- Configure Socket.io efficiently: broadcast events only to relevant rooms/clients to minimize payload size.

# Database Rules (PostgreSQL)
- Define clean, normalized relational schemas for `TrafficLogs`, `AdCampaigns`, and `SystemLogs`.
- Use parameterized queries or a reliable ORM (like Prisma) to prevent SQL injection.
- Include `created_at` and `updated_at` timestamps on all tables.

# AI Generation Directives
- DO NOT output explanations unless requested. Return only the code.
- DO NOT apologize or use filler phrases like "Certainly!" or "Here is the code."
- Include clear docstrings for complex business logic, especially around Google Analytics data parsing.
- Always include try/catch blocks for network requests and database operations.