# ShipTrack

A full-stack shipping tracking application built with Express.js, React, and PostgreSQL.

## Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database (or Neon cloud database)

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your variables:

```bash
cp env.example .env
```

Edit `.env` and set the following required variables:

- `DATABASE_URL`: Your PostgreSQL connection string
- `SESSION_SECRET`: A random string for session encryption
- `PORT`: Server port (default: 5000)

### 3. Database Setup

Push the database schema:

```bash
npm run db:push
```

### 4. Start Development Servers

The development setup runs two servers concurrently:

- **API Server**: Express.js backend on port 5000
- **Client Server**: Vite dev server on port 3000

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1: Start the API server
npm run dev:server

# Terminal 2: Start the client dev server  
npm run dev:client
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:5000/api

## Production Build

Build the application for production:

```bash
npm run build
npm start
```

## Project Structure

```
├── client/          # React frontend
├── server/          # Express.js backend
├── shared/          # Shared types and schemas
├── dist/            # Production build output
└── attached_assets/ # Static assets
```

## Available Scripts

- `npm run dev` - Start both development servers
- `npm run dev:server` - Start only the API server
- `npm run dev:client` - Start only the client dev server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:push` - Push database schema changes
