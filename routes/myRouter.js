const { Router } = require('express');
const myRouter = Router();

myRouter.get('/create', (req, res) => {
  res.render("createUser");
})

myRouter.post('/create', (req, res) => {
  //do something
  console.log("aww. you tried to create a user");
  res.redirect('/');
});

myRouter.get('/', (req, res) => {
  res.render("home");
});

module.exports = myRouter;