# Spotify Stats Web App - Project Roadmap
## Project Setup & Basic Server

- [ ] Initialize a new Git repository and create a project-level `.gitignore` (especially for `node_modules`).
- [ ] Initialize the Node.js project and install initial dependencies: `npm install express ejs`.
- [ ] Create the core server file (app.js).
- [ ] Set up the Express server:
    - [ ] Require `express`.
    - [ ] Set EJS as the view engine (`app.set('view engine', 'ejs')`).
    - [ ] Set up a `public` directory for static assets (CSS, client-side JS) using `app.use(express.static('public'))`.
- [ ] Create the basic file structure:
    ```
    /
    ├── public/
    │   ├── css/
    │   │   ├──── style.css (main style)
    |   |   └── other.css (other styles for different views)
    │   ├── js/
    │   |   ├── api.js  (for server fetching logic)
    │   |   ├── routes.js  (for SPA logic)
    |   |   ├── views.js (for client-side rendering)
    │   |   └── other.js  (for other scripts)
    |   └────index.html(for loading the scripts)
    ├── views/ (Server-side templates)
    │   ├── index.ejs   (our main app page)
    |   └──others.ejs
    ├── .gitignore (node_modules and others)
    ├── app.js        (our Express server)
    ├── routes/
    │   ├── router1
    │   └── router2 , etc
    |
    ├── model/ (Models that modules might use)
    ├── modules/ (Modules for the server)
    └── package.json
    ```
- [ ] Create a "home" route (`/`) in `app.js` that renders the `index.ejs` view (`res.render('index')`).
- [ ] Start the server (`node app.js`) and confirm you can see the (mostly empty) `index.ejs` page in your browser.

## Grab data (Authentification / Data upload)

*Focus: Allow user to login / upload data

- [ ] Setup Spotify LOGIN with Client ID and Client Secret from Spotify.
- [ ] Create a `/login` route on the Express server:
    - [ ] Redirects the user to the Spotify authorization URL.
- [ ] Add a "Login with Spotify" button to `index.ejs` that links to your `/login` route.
- [ ] **Goal:** A user can click the button, approve the app on Spotify, and be redirected back, with your server successfully getting an Access Token.

*Focus: Allow user to upload a file and create a non-spotify account, to not have to upload the data every time

- [ ] Setup file upload middleware
- [ ] Create a `/upload` route on the Express server
- [ ] Receive the content of the upload req on the server

## Basic API & Frontend Fetch

- [ ] If login used, checked if authorized then request data from Spotify through API.
- [ ] Send the data from Spotify API/File upload to the model/external python script to process
- [ ] Get result and store it (JSON file beginning, database afterwards)
- [ ] Make different router requests for different kinds of data fetching

## Data Processing & Visualization

- [ ] Create new API routes on your server (e.g., `/api/top-artists`, `/api/top-tracks`).
- [ ] **Data Processing (JS):** Create a separate js model that your server can use / Use python script and integrate with Node server for data processing.
    - [ ] Write functions that take the raw JSON from Spotify and transform it into simple stats (e.g., a function to count top genres from the top artists list, a function to calculate average track popularity).
    - [ ] Your API routes should now return this *processed* JSON.
- [ ] **Frontend Visualization:**
    - [ ] Choose a client-side charting library (For graphs and others) \ Send the graphs as images from server but better if interactive in client side.

## Database & User Persistence

*Focus: Make the app stateful. Securely store user data and refresh tokens so they don't have to log in every time.*

- [ ] Choose and set up a database (probably mondodb).
- [ ] Create a `User` schema. This should store:
    - [ ] `spotifyId` (to identify them)
    - [ ] `displayName`
    - [ ] `refreshToken`.
    - [ ] `accessToken` (with an expiry time)
    - [ ] `processedData` (or similar, to cache results)
- [ ] **Update Auth Flow:**
    - [ ] Find or create a user in your DB based on their `spotifyId`.
    - [ ] **Securely store the `refreshToken`** in the DB for that user.
- [ ] Keep the user logged in on your server until browser closes/clears cache.
- [ ] Create a "token refresh" mechanism:
    - [ ] Before making an API call to Spotify, check if the Access Token is expired.
    - [ ] If it is, use the user's *saved `refreshToken`* to request a new Access Token from Spotify. Do this only if person wants to update spotify Data.
- [ ] Create a `/logout` route that destroys the user's session.
- [ ] Create a way to delete information from the DB entirely (Delete account)