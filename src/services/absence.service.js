const { BaseParseService } = require("./base-parse.service");
const absenceModel = require("../models/absence.model");

const absenceService = new BaseParseService(absenceModel.className, absenceModel.defaultIncludes);

module.exports = {
  absenceService,
};
