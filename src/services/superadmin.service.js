const { BaseParseService } = require("./base-parse.service");
const { CLASSES } = require("../config/classes");

const configService = new BaseParseService(CLASSES.SYSTEM_CONFIG);
const auditLogService = new BaseParseService(CLASSES.AUDIT_LOG);

module.exports = {
  configService,
  auditLogService,
};
