const express = require("express");
const app = express();
const path = require("node:path");
const myRouter = require('./routes/myRouter');


//app.use(express.urlencoded({ extended: true }));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

const assetsPath = path.join(__dirname, "styles");
app.use(express.static(assetsPath));

app.use('/', myRouter);

const PORT = 3000;
app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`listening on port ${PORT}!`);
});

