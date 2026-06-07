const { createResource, resourceService } = require("../services/resource.service");
const { successResponse } = require("../utils/api-response");

async function listResourcesController(req, res) {
  const items = await resourceService.list({ limit: 50 });
  res.json(successResponse({ message: "Resources fetched successfully.", data: items }));
}

async function createResourceController(req, res) {
  const item = await createResource(req.body);
  res.status(201).json(successResponse({ message: "Resource uploaded successfully.", data: item }));
}

module.exports = {
  listResourcesController,
  createResourceController,
};
