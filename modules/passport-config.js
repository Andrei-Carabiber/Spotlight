const LocalStrategy = require('passport-local').Strategy
const bcrypt = require('bcrypt')

const make_db_model = require("../model/userAccount")
const db_model = make_db_model();


function initialize(passport) {

    let authenticate = async (email, password, done) => {
        try {
            const user = await db_model.getUserByEmail(email);
            if (user == null) {
                return done(null, false, { message: "No user found with that email" });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (isMatch) {
                return done(null, user);
            } else {
                return done(null, false, { message: "Password is not matching" });
            }
        } catch (e) {
            return done(e);
        }
    };

    passport.use(new LocalStrategy({usernameField: 'email'}, authenticate))
    passport.serializeUser((user, done) => done(null, user.email));
    passport.deserializeUser(async (email, done) => done(null, await db_model.getUserByEmail(email)));
}

module.exports = initialize