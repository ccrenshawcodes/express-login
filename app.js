//  external dependencies
const express = require("express");
const app = express();
const path = require("node:path");
const bcrypt = require("bcryptjs");
const passport = require("passport");
const session = require("express-session");
const LocalStrategy = require("passport-local").Strategy;

//  local dependencies
const myRouter = require("./routes/myRouter");
const pool = require("./db/pool.js");

//  basic app setup
app.use(express.urlencoded({ extended: true }));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

const assetsPath = path.join(__dirname, "styles");
app.use(express.static(assetsPath));

//  session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use(passport.session());

//  passport setup

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const { rows } = await pool.query(
        "SELECT * FROM user_data WHERE username = $1",
        [username],
      );
      const user = rows[0];

      const match = user
        ? await bcrypt.compare(password, user.hashed_pwd)
        : null;

      if (!user) {
        console.log("Username does not exist");
        return done(null, false, { message: "Incorrect username" });
      }
      if (!match) {
        console.log("Incorrect password");
        return done(null, false, { message: "Incorrect password" });
      }

      return done(null, user);
    } catch (err) {
      console.error(err);
      return done(err);
    }
  }),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM user_data WHERE id = $1", [
      id,
    ]);
    const user = rows[0];

    done(null, user);
  } catch (err) {
    console.error(err);
    done(err);
  }
});

app.use("/", myRouter);

app.listen(process.env.APP_PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`listening on port ${process.env.APP_PORT}!`);
});
