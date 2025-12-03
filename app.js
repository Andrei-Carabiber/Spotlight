const path = require('path');
const express = require('express');
const logger = require('morgan');
const methodOverride = require('method-override');
const multer = require('multer');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const passport = require('passport');
const flash = require('express-flash');
const session = require('express-session')
const fetch = require("node-fetch");
const analyzer = require("./model/analyzer");

const initializePassport = require("./modules/passport-config");
initializePassport(passport)

dotenv.config();


//connect to mongodb
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch(err => console.error('MongoDB connection error:', err));

/**
 * Middleware to check if a user is authenticated.
 * Passport.js adds the `isAuthenticated()` method to the request object.
 */
function isAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next(); // User is logged in, proceed to the next middleware/route handler.
    }
    // User is not logged in, redirect to the login page.
    res.redirect('/login');
}

/**
 * Middleware to check if a user is not authenticated.
 * Passport.js adds the `isAuthenticated()` method to the request object.
 */
function isNotAuthenticated(req, res, next) {
    if (!req.isAuthenticated()) {
        return next(); // User is logged in, proceed to the next middleware/route handler.
    }
    // User is logged in, redirect to the home page.
    res.redirect('/');
}



// Express application and HTTP server initialization sandwich
const server = initServer(initControllers(initMiddleware(initApp())));

/**
 * Boot the Express application
 */
function initApp() {
    let app = express();

    // EJS views are precompiled via the `npm prestart` script

    require('ejsc-views').compileAsync();


    app.set("view engine", "ejs");

    return app;

}


function initMiddleware(app) {
    app.use(logger('dev'));


    app.use(express.urlencoded({
        limit: '4MB',
        extended: false
    }));

    app.use(express.json({ limit: '4MB' }));

    app.use(methodOverride("_method"));

    app.use(flash())

    app.use(session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false
    }))

    app.use(passport.initialize())

    app.use(passport.session())



    return app;

}


function initControllers(app) {

    let spotifyToken = null;
    let spotifyExpiration = 0;

    async function getSpotifyToken() {

        try {
            const expired = Date.now() > spotifyExpiration;

            if (spotifyToken && !expired)
                return spotifyToken;

            const clientId = process.env.SPOTIFY_CLIENT_ID;
            const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

            const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

            const res = await fetch("https://accounts.spotify.com/api/token", {
                method: "POST",
                headers: {
                    Authorization: `Basic ${auth}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: "grant_type=client_credentials",
            });

            const data = await res.json();

            spotifyToken = data.access_token;
            spotifyExpiration = Date.now() + data.expires_in * 1000 - 5000;

            return spotifyToken;
        } catch (error) {
            console.log("Error while fetching token:", error)
        }

    }

    analyzer.setTokenProvider(getSpotifyToken);

    (async () => {
        const token = await getSpotifyToken();
        console.log("Spotify token test:", token ? "OK" : "FAILED");
    })();

    // Dynamically load all routers from the /routes directory
    const routers = require("./routes");

    // Define which routes require which authentication state
    const publicRoutes = ["login", "register"];
    const protectedRoutes = [
        "logout", "analyzer", "overview", "profile",
        "status", "evolution", "pattern", "trivia"
    ];

    // Apply middleware and register routers dynamically
    for (const routeName in routers) {
        const path = `/${routeName}`;
        const router = routers[routeName];

        if (publicRoutes.includes(routeName)) {
            app.use(path, isNotAuthenticated, router);
        } else if (protectedRoutes.includes(routeName)) {
            app.use(path, isAuthenticated, router);
        }
    }

    //For index/home page
    app.use("/", routers["home"]);

    // Static file serving should come AFTER dynamic routes
    app.use(express.static(path.join(__dirname, "public")));

    app.use(function (req, res, next) {
        const err = new Error('Not Found');
        err.status = 404;
        next(err)
    });

    app.use(function (err, req, res, next) {
        res.status(err.status || 500);
        res.json({
            message: err.message,
            error: err
        })
    });

    return app;

}

function initServer(app) {

    app.set("port", process.env.PORT || 8989);

    let server = app.listen(app.get("port"));

    server.on('listening', function () {
        console.log('Express server listening on http://localhost:' + server.address().port);
    });

    return server;

}