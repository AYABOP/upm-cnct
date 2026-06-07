const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Message",
  className: CLASSES.MESSAGE,
  defaultIncludes: ["conversation", "auteur"],
};
