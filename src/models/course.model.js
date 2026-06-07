const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Course",
  className: CLASSES.COURSE,
  defaultIncludes: ["programme", "promotion", "enseignantResponsable"],
};
