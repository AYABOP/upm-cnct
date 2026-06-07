const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Timetable",
  className: CLASSES.TIMETABLE,
  defaultIncludes: ["module", "enseignant", "salle", "promotion"],
};
