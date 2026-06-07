const { CLASSES } = require("../config/classes");

module.exports = {
  name: "Payment",
  className: CLASSES.PAYMENT,
  defaultIncludes: ["etudiant", "echeance"],
};
