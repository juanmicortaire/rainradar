# Rain Radar

A real-time weather radar visualization application for Spain and Europe, displaying animated precipitation data with interactive controls.

## Features

- **Live precipitation radar** with animated timeline
- **Dual data sources**: RainViewer (global) + AEMET (Spain high-resolution, optional)
- **Interactive map** with zoom, pan, and opacity controls
- **Playback controls** with multiple speeds (0.5x, 1x, 2x, 4x)
- **Backend tile caching** for improved performance
- **Dark theme UI** with professional design
- **Error boundaries** for graceful error handling
- **Rate limiting** to prevent API abuse

## Architecture

- **Frontend**: React 19 + Vite + Leaflet
- **Backend**: Express + Node.js with in-memory caching
- **Data Sources**: RainViewer API (primary), AEMET OpenData (optional)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
```

### Configuration

#### Backend Configuration

Copy the example environment file and configure:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
# Server port (default: 3002)
PORT=3002

# CORS origin for frontend (default: http://localhost:5173)
CORS_ORIGIN=http://localhost:5173

# AEMET API Key (optional, for Spain high-resolution radar)
# Register at https://opendata.aemet.es/
AEMET_API_KEY=your_api_key_here
```

#### Frontend Configuration

The frontend uses centralized configuration in `src/config.js`. You can override settings via environment variables:

```bash
# Optional: Create .env file in project root
cp .env.example .env
```

Available configuration in `src/config.js`:
- **Map settings**: Default center, zoom levels, base tile URLs
- **Animation settings**: Playback speeds, default opacity
- **API settings**: Backend URL, refresh interval

### Running the Application

#### Development Mode

Start both frontend and backend in separate terminals:

```bash
# Terminal 1: Start backend server
cd server
npm run dev

# Terminal 2: Start frontend dev server
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3002
- Backend Health: http://localhost:3002/api/health

#### Production Build

```bash
# Build frontend
npm run build

# Preview production build
npm run preview

# Run backend in production
cd server
npm start
```

## Project Structure

```
rainradar/
├── src/                      # Frontend source code
│   ├── components/           # React components
│   │   ├── ErrorBoundary.jsx # Error boundary for crash recovery
│   │   ├── RadarMap.jsx      # Map with radar overlay
│   │   ├── Timeline.jsx      # Playback controls
│   │   ├── Legend.jsx        # Precipitation intensity legend
│   │   ├── Header.jsx        # App header with controls
│   │   └── LoadingOverlay.jsx # Loading indicator
│   ├── hooks/                # Custom React hooks
│   │   └── useRadarAnimation.js # Animation state management
│   ├── services/             # API clients
│   │   └── radarApi.js       # Backend API integration
│   ├── config.js             # Centralized configuration
│   ├── App.jsx               # Root component
│   └── main.jsx              # Application entry point
├── server/                   # Backend server
│   └── src/
│       ├── routes/           # API routes
│       │   ├── tiles.js      # Tile proxy with rate limiting
│       │   └── metadata.js   # Frame metadata endpoints
│       ├── services/         # Business logic
│       │   ├── cacheManager.js     # Cache management
│       │   ├── rainviewerFetcher.js # RainViewer API client
│       │   └── aemetFetcher.js      # AEMET API client (placeholder)
│       ├── middleware/       # Express middleware
│       │   └── rateLimiter.js # Rate limiting configuration
│       ├── config/           # Server configuration
│       │   └── index.js      # Centralized settings
│       └── index.js          # Server entry point
├── public/                   # Static assets
├── package.json              # Frontend dependencies
├── vite.config.js            # Vite configuration
└── README.md                 # This file
```

## API Endpoints

### Metadata

- `GET /api/metadata/frames` - List available radar frames
- `GET /api/metadata/sources` - Data source information
- `GET /api/metadata/stats` - Cache statistics

### Tiles

- `GET /api/tiles/rainviewer/*` - Proxy RainViewer tiles (cached)
- `GET /api/tiles/aemet/:radarId/:z/:x/:y` - AEMET tiles (not yet implemented)
- `GET /api/tiles/composite/:timestamp/:z/:x/:y` - Composite tiles (not yet implemented)

### Health

- `GET /api/health` - Server health check

## Configuration Reference

### Backend (`server/src/config/index.js`)

- **Server**: Port, CORS settings
- **Cache**: TTLs, max tiles, check periods
- **RainViewer**: API URLs, tile settings
- **AEMET**: API configuration, radar stations
- **Map**: Default view, prefetch coordinates

### Frontend (`src/config.js`)

- **API_CONFIG**: Backend URL, refresh interval, timeout
- **MAP_CONFIG**: Center, zoom, tile URLs
- **ANIMATION_CONFIG**: Speeds, opacity defaults
- **RADAR_CONFIG**: Tile size, layer settings
- **UI_CONFIG**: Transition durations

## Rate Limiting

The backend implements rate limiting to prevent abuse:

- **Tile endpoints**: 100 requests/minute per IP
- **Metadata endpoints**: 60 requests/minute per IP
- Automatically bypassed for localhost in development

## Development Notes

### AEMET Integration Status

AEMET high-resolution radar integration is **not yet implemented**. Placeholder routes exist with comprehensive documentation on implementation requirements:

- GeoTIFF to PNG tile conversion needed
- Coordinate transformation required (AEMET projection → Web Mercator)
- See inline documentation in `server/src/routes/tiles.js`

### Adding Tests

Tests are recommended for:
- Animation logic (`hooks/useRadarAnimation.js`)
- Cache management (`server/src/services/cacheManager.js`)
- Tile validation (`server/src/routes/tiles.js`)

## Technologies

- **React 19.2** - UI framework
- **Vite 7.3** - Build tool
- **Leaflet 1.9** - Interactive maps
- **Express 4.21** - Backend framework
- **node-cache 5.1** - In-memory caching
- **express-rate-limit 7.5** - Rate limiting

## License

[Add your license here]

## Contributing

[Add contribution guidelines here]

## Acknowledgments

- [RainViewer](https://www.rainviewer.com/) - Global radar data
- [AEMET OpenData](https://opendata.aemet.es/) - Spain meteorological data
- [CartoDB](https://carto.com/) - Dark map tiles
