const { body } = require("express-validator");

const createValidators = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("username must not be empty")
    .isLength({ min: 3, max: 30 })
    .withMessage("username must be between 3 and 30 characters")
    .escape(),
  body("pwd")
    .trim()
    .notEmpty()
    .withMessage("password must not be empty to create a user")
    .isLength({ min: 7, max: 30 })
    .withMessage("password must be between 7 and 30 characters")
    .escape(),
];

const loginValidators = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("username must not be empty")
    .isLength({ min: 3, max: 30 })
    .withMessage("username must be between 3 and 30 characters")
    .escape(),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("password must not be empty to log in")
    .isLength({ min: 7, max: 30 })
    .withMessage("password must be between 7 and 30 characters")
    .escape(),
];

module.exports = { createValidators, loginValidators };
