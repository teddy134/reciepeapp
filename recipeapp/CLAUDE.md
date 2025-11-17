# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a full-stack recipe application with a React + Vite frontend and Node.js + Express backend. The frontend uses React 19 with Vite for fast HMR. The backend provides a REST API with MongoDB for data persistence and JWT-based authentication.

## Development Commands

### Frontend (from root directory)

- **Start development server**: `npm run dev`
  - Starts Vite dev server with HMR
  - Application will be available at http://localhost:5173 (default)

- **Build for production**: `npm run build`
  - Creates optimized production build in `dist/` directory
  - Uses Vite's build process

- **Preview production build**: `npm run preview`
  - Serves the production build locally for testing
  - Run after `npm run build`

- **Run linter**: `npm run lint`
  - Runs ESLint on the codebase
  - Uses flat config format (eslint.config.js)

### Backend (from backend/ directory)

- **Start backend server**: `npm start`
  - Runs the production server on port 5001 (default)
  - Requires MongoDB to be running

- **Start in development mode**: `npm run dev`
  - Uses nodemon for auto-restart on file changes
  - Recommended for development

**Important**: Before running the backend, ensure:
1. MongoDB is installed and running locally (or set `MONGODB_URI` in `.env` to point to your MongoDB instance)
2. Environment variables are configured in `backend/.env` (use `backend/.env.example` as template)
   - `PORT=5001` - Backend server port
   - `MONGODB_URI=mongodb://localhost:27017/recipeapp` - MongoDB connection string
   - `JWT_SECRET` - Secret key for JWT signing (change in production)
   - `JWT_EXPIRE=7d` - Token expiration duration
   - `NODE_ENV=development` - Environment mode
3. Frontend `.env` should have `VITE_API_URL=http://localhost:5001/api` to connect to backend

## Architecture

### Backend Architecture

The backend follows a standard Express.js MVC-like architecture:

**Directory Structure:**
- `backend/src/models/` - Mongoose schemas and models
  - `User.js` - User model with password hashing (bcrypt) and validation
  - `Recipe.js` - Recipe model with fields for title, description, ingredients, instructions, image, timing, and metadata
- `backend/src/routes/` - API route handlers
  - `auth.js` - Authentication endpoints (register, login, get current user)
  - `recipes.js` - Recipe CRUD endpoints with filtering and pagination
- `backend/src/middleware/` - Express middleware
  - `auth.js` - JWT authentication middleware and token generation
- `backend/src/config/` - Configuration files
  - `db.js` - MongoDB connection setup
- `backend/src/server.js` - Main Express application entry point

**Authentication Flow:**
1. Users register/login via `/api/auth/register` or `/api/auth/login`
2. Server returns a JWT token upon successful authentication
3. Protected routes require `Authorization: Bearer <token>` header
4. The `protect` middleware validates tokens and attaches user to `req.user`

**API Endpoints:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/me` - Get current authenticated user (protected)
- `GET /api/recipes` - Get all recipes with optional filtering (search, category, difficulty) and pagination
- `GET /api/recipes/:id` - Get single recipe by ID
- `POST /api/recipes` - Create new recipe (protected)
- `PUT /api/recipes/:id` - Update recipe (protected, owner only)
- `DELETE /api/recipes/:id` - Delete recipe (protected, owner only)
- `GET /api/recipes/user/:userId` - Get all recipes by specific user

**Database Models:**
- Recipes are owned by users (referenced by `user` field)
- Recipes include metadata: category, difficulty, prep/cook time, servings
- Text search is enabled on recipe title and description fields

### Frontend Architecture

The application follows a standard React component architecture with Context API for state management:

**Directory Structure:**
- `src/main.jsx` - Application entry point with React StrictMode
- `src/App.jsx` - Main application component that handles recipe fetching and filtering
- `src/components/` - React components (Header, CategoryNav, RecipeCard)
- `src/context/` - React Context providers
  - `AuthContext.jsx` - Provides authentication state and methods throughout the app
- `src/services/` - API service layer
  - `api.js` - Centralized API calls to backend (authAPI and recipeAPI)

**State Management:**
- Uses React Context API for global state (authentication)
- AuthContext provides: `user`, `loading`, `error`, `login()`, `register()`, `logout()`, `isAuthenticated`
- JWT tokens stored in localStorage
- The `useAuth()` hook accesses authentication context

**API Communication:**
- All backend calls go through `src/services/api.js`
- API URL configured via `VITE_API_URL` environment variable (defaults to `http://localhost:5001/api`)
- Auth token automatically included in protected requests via `getAuthToken()` helper
- Centralized error handling with `handleResponse()` helper

### Styling Approach

- Global styles in `src/index.css` and `src/App.css`
- Component-specific CSS files co-located with components in `src/components/`
- CSS files follow naming convention: `ComponentName.css` for component `ComponentName.jsx`

### Build Configuration

- **Vite**: Uses `@vitejs/plugin-react` for React Fast Refresh via Babel
- **ESLint**: Uses flat config format with React Hooks and React Refresh plugins
  - Custom rule: `no-unused-vars` ignores uppercase variables (typically constants)
  - Configured for browser globals and JSX support

## Technology Stack

### Frontend
- React 19.2.0
- Vite 7.2.2
- ESLint 9.39.1 with React plugins
- No TypeScript (plain JavaScript/JSX)

### Backend
- Node.js with ES Modules
- Express 4.18.2
- MongoDB with Mongoose 8.0.0
- JWT authentication (jsonwebtoken)
- bcryptjs for password hashing
- express-validator for input validation
- CORS enabled for cross-origin requests
