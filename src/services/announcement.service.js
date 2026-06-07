const { BaseParseService } = require("./base-parse.service");
const announcementModel = require("../models/announcement.model");

const announcementService = new BaseParseService(announcementModel.className, announcementModel.defaultIncludes);

module.exports = {
  announcementService,
};
