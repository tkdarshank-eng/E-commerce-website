const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "default_jwt_secret_key_987654", {
    expiresIn: "30d",
  });
};

module.exports = generateToken;
