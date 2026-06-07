const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Request",
  className: CLASSES.REQUEST,
  defaultIncludes: ["demandeur", "assigneA"],
};
