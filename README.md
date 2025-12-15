# Spotlight (prj-spotilyzer)

**Spotlight** is a web application designed to analyze and visualize Spotify listening statistics. Developed as a university project, it allows users to gain insights into their music taste by uploading their Spotify data files.

## Project Overview

This application is built using Node.js and Express, serving dynamic content via EJS templates. It aims to provide a seamless experience for users to explore their music data through interactive visualizations.

### Key Features

- **Advanced Data Processing**:
  - **Top Metrics**: Calculates top artists, tracks, and albums based on play count and duration.
  - **Temporal Analysis**: Visualizes listening trends by hour, weekday, month, and season.
  - **Behavioral Insights**: Tracks skip rates, shuffle usage, repeat rates, and longest listening streaks.
- **Visualizations**: Interactive charts and graphs to display listening habits.
- **User Persistence**: Database integration to store user profiles and refresh sessions securely.
- **File Support**: Processes Spotify Extended Streaming History (ZIP containing JSON files).

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Redis
- **Frontend**: EJS (Embedded JavaScript templates), CSS, Client-side JavaScript
- **API**: Spotify Web API

## Project Structure

```
/
├── public/          # Static assets (CSS, JS, Images)
├── views/           # Server-side templates (EJS)
├── routes/          # Express route handlers
├── model/           # Data models
├── modules/         # Helper modules
├── app.js           # Main application entry point
└── package.json     # Project dependencies
```

## Getting Started

1.  **Install dependencies:**
    ```bash
    yarn install
    ```
2.  **Configure environment variables:**
    Create a `.env` file in the root directory. You need these environment variables for the server to work:
    ```env
    MONGODB_URI=mongodb://localhost:27017/spotlight
    SPOTIFY_CLIENT_ID=your_spotify_client_id
    SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
    SESSION_SECRET=your_session_secret
    ```
3.  **Start the server:**
    ```bash
    yarn dev
    ```

## Team Members

 - Boccella Lidia
 - Carabiber Luca Andrei
 - Mamone Sofia
 - Scoglio Matias
 - Sharon Xiaoyang Sara
 - Tugcu Matthias
