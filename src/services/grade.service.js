const { BaseParseService } = require("./base-parse.service");
const gradeModel = require("../models/grade.model");

const gradeService = new BaseParseService(gradeModel.className, gradeModel.defaultIncludes);

module.exports = {
  gradeService,
};
