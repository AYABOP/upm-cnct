const { CLASSES } = require("../config/classes");

module.exports = {
  name: "User",
  className: CLASSES.USER,
  defaultIncludes: ["promotion", "programme", "filiere", "classe"],
};
