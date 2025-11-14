const LocalStrategy = require('passport-local').Strategy
const bcrypt = require('bcrypt')

const db_model = require("../model/userAccount")


function initialize(passport) {
    
    let authenticate = (email, password, done) => {
    const user = db_model.getUser(email);

    if (user == null) {
        return done(null, false, {message: "No user found with that email"})
    }

    try {
        if (bcrypt.compare(password, user.password)) {

        } else {
            return done(null, false, {message: "Password is not matching"})
        }
    } catch (e) {
        return done(e);
    }
}

    passport.use(new LocalStrategy({usernameField: 'email'}, authenticate))
    passport.serializeUser((user, done) => {});
    passport.deserializeUser((id, done) => {})
}

module.exports = initialize