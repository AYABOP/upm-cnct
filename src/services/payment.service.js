const { BaseParseService } = require("./base-parse.service");
const paymentModel = require("../models/payment.model");

const paymentService = new BaseParseService(paymentModel.className, paymentModel.defaultIncludes);

module.exports = {
  paymentService,
};
