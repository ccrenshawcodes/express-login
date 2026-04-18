//  external dependencies
const { Router } = require('express');
const myRouter = Router();
const bcrypt = require("bcryptjs");

//  local dependencies
const pool = require("../db/pool.js");

myRouter.get('/create', (req, res) => {
  res.render("createUser");
})

myRouter.post('/create', async (req, res, next) => {
  try {
    const pwdHash = await bcrypt.hash(req.body.pwd, 12);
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

myRouter.get('/', (req, res) => {
  res.render("home");
});

module.exports = myRouter;