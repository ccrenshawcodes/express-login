//  external dependencies
const { Router } = require("express");
const myRouter = Router();
const bcrypt = require("bcryptjs");
const passport = require("passport");

//  local dependencies
const pool = require("../db/pool.js");

myRouter.get("/create", (req, res) => {
  res.render("createUser");
});

myRouter.post("/create", async (req, res, next) => {
  try {
    const pwdHash = await bcrypt.hash(req.body.password, 12);
    await pool.query(
      "INSERT INTO user_data (username, hashed_pwd, last_name, first_name) VALUES ($1, $2, $3, $4)",
      [req.body.username, pwdHash, req.body.lastName, req.body.firstName],
    );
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
    failureRedirect: "/",
  }),
);

myRouter.get("/log-out", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});

myRouter.get("/forgot-pwd", (req, res) => {
  res.render("forgotPwd");
});

myRouter.get("/", (req, res) => {
  res.render("home", { user: req.user });
});

module.exports = myRouter;
