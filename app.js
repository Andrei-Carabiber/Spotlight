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
        limit: '32MB',
        extended: false
    }));

    app.use(express.json({ limit: '32MB' }));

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
    }

    analyzer.setTokenProvider(getSpotifyToken);

    (async () => {
        const token = await getSpotifyToken();
        console.log("Spotify token test:", token ? "OK" : "FAILED");
    })();

    //This loads index.js router, no need to setup router.get for index here!
    const routers = require("./routes");

    //For login page
    app.use("/login", isNotAuthenticated, routers["login"]);

    //For register page
    app.use("/register", isNotAuthenticated, routers["register"]);

    app.use("/logout", isAuthenticated, routers["logout"]);

    app.use("/analyzer", isAuthenticated, routers["analyzer"]);

    app.use("/overview", isAuthenticated, routers["overview"])

    app.use("/profile", isAuthenticated, routers["profile"])

    app.use("/status", isAuthenticated, routers["status"])

    app.use("/evolution", isAuthenticated, routers["evolution"])

    app.use("/pattern", isAuthenticated, routers["pattern"])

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