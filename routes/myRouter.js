//  external dependencies
const { Router } = require("express");
const myRouter = Router();
const bcrypt = require("bcryptjs");
const passport = require("passport");
const { validationResult } = require("express-validator");

//  local dependencies
const pool = require("../db/pool.js");
const {
  createValidators,
  loginValidators,
} = require("../validation/validators.js");

myRouter.get("/create", (req, res) => {
  res.render("createUser");
});

myRouter.post("/create", [createValidators], async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    console.error(
      "These inputs could not be validated. Please try again to create your user.",
    );
    return res.status(400).render("createUser", { errors: errors.array() });
  }

  console.log(req.body.pwd);

  try {
    const pwdHash = await bcrypt.hash(req.body.pwd, 12);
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
  [loginValidators],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.error(
        "These inputs could not be validated. Please try again to log in.",
      );
      return res
        .status(400)
        .render("home", { user: req.user, errors: errors.array() });
    }
    next();
  },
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
