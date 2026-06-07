const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Grade",
  className: CLASSES.GRADE,
  defaultIncludes: ["etudiant", "module", "session"],
};
