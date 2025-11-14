const path = require('path');

const express = require('express');

const logger = require('morgan');

const methodOverride = require('method-override');

const multer = require('multer');

const dotenv = require('dotenv');

const mongoose = require('mongoose');

dotenv.config();

//connect to mongodb
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));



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
        extended: false
    }));

    app.use(express.json({ limit: '4MB' }));

    app.use(express.static(path.join(__dirname, "public")));

    app.use(methodOverride("_method"));

    return app;

}


function initControllers(app) {

    //This loads index.js router, no need to setup router.get for index here!
    const routers = require("./routes");

    //For login page
    app.use("/login", routers["login"]);

    //For register page
    app.use("/register", routers["register"]);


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