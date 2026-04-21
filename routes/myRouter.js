//  external dependencies
const { Router } = require('express');
const myRouter = Router();
const bcrypt = require("bcryptjs");
const passport = require("passport");
const session = require("express-session");
const LocalStrategy = require('passport-local').Strategy;

//  local dependencies
const pool = require("../db/pool.js");

//  Passport setup
myRouter.use(session({secret: "cats", resave: false, saveUninitialized: false}));
myRouter.use(passport.session());

passport.use(
  new LocalStrategy(async (username, password, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM user_data WHERE username = $1", [username]);
    const user = rows[0];

    const match = await bcrypt.compare(password, user.hashed_pwd);

    if (!user) {
      console.log('Username does not exist');
      return done(null, false, { message: "Incorrect username" });
    }
    if (!match) {
      console.log('Incorrect password');
      return done(null, false, { message: "Incorrect password" });
    }

    return done(null, user);

  } catch(err) {
    console.error(err);
    return done(err);
  }})
)

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM user_data WHERE id = $1", [id]);
    const user = rows[0];

    done(null, user);
  } catch (err) {
    console.error(err);
    done(err);
  }
})

myRouter.get('/create', (req, res) => {
  res.render("createUser");
})

myRouter.post('/create', async (req, res, next) => {
  try {
    const pwdHash = await bcrypt.hash(req.body.password, 12);
    await pool.query("INSERT INTO user_data (username, hashed_pwd, last_name, first_name) VALUES ($1, $2, $3, $4)", [
      req.body.username,
      pwdHash,
      req.body.lastName, 
      req.body.firstName
    ]);
    res.redirect("/");
  } catch (err) {
    console.error(err);
    next(err);
  }
});

myRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/"
  })
);

myRouter.get("/log-out", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});


myRouter.get('/', (req, res) => {
  res.render("home", { user: req.user });
});

module.exports = myRouter;