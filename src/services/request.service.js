const { BaseParseService } = require("./base-parse.service");
const requestModel = require("../models/request.model");

const requestService = new BaseParseService(requestModel.className, requestModel.defaultIncludes);

module.exports = {
  requestService,
};
