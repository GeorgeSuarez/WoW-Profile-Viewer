# WoW Profile Viewer

A TypeScript web application built with Bun that displays World of Warcraft character profiles including achievements, mounts, and toys using the Blizzard Developer API.

## Features

- Search for any character by realm and name
- View character information (level, race, class, faction)
- Display achievement points and recent achievements
- Browse collected mounts and toys
- Real-time statistics on collection progress
- Responsive design with a dark theme

## Prerequisites

- [Bun](https://bun.sh/) installed
- Blizzard Developer API credentials (Client ID and Client Secret)

## Setup

1. Get your Blizzard API credentials:
   - Go to [Blizzard Developer Portal](https://develop.battle.net/)
   - Create an account and register an application
   - Copy your Client ID and Client Secret

2. Create a `.env` file in the project root:

```env
BLIZZARD_CLIENT_ID=your_client_id_here
BLIZZARD_CLIENT_SECRET=your_client_secret_here
BLIZZARD_REGION=us
BLIZZARD_NAMESPACE=profile-us
BLIZZARD_LOCALE=en_US
```

## Running the Application

Start the development server:

```bash
bun --hot ./index.ts
```

Then open http://localhost:3000 in your browser.

## API Endpoints

- `GET /api/character/:realm/:name` - Fetch character profile data

## Project Structure

```
.
├── index.ts           # Server entry point
├── index.html         # HTML entry point
├── frontend.tsx       # React frontend application
├── blizzard-api.ts    # Blizzard API client
├── types.ts           # TypeScript type definitions
├── styles.css         # Application styles
├── .env               # Environment variables (not tracked)
└── README.md          # This file
```

## Technologies Used

- Bun runtime and bundler
- TypeScript
- React
- Blizzard Developer API
