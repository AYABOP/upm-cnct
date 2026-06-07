const { BaseParseService } = require("./base-parse.service");
const resourceModel = require("../models/resource.model");
const { createParseFile } = require("../utils/parse-file");

const resourceService = new BaseParseService(resourceModel.className, resourceModel.defaultIncludes);

async function createResource(payload) {
  const file = await createParseFile({
    fileName: payload.fileName,
    base64: payload.fileBase64,
  });

  return resourceService.create({
    titre: payload.titre || payload.title,
    description: payload.description || "",
    chapitre: payload.chapitre || payload.kind || "",
    urlExterne: payload.urlExterne || payload.fileUrl || "",
    visibilite: payload.visibilite || "private",
    fichier: file,
    moduleId: payload.moduleId || "",
    moduleName: payload.moduleName || "",
    className: payload.className || "",
    classNames: Array.isArray(payload.classNames) ? payload.classNames : [],
    kind: payload.kind || "",
    fileName: payload.fileName || "",
    fileType: payload.fileType || "",
    teacherId: payload.teacherId || "",
    teacherName: payload.teacherName || "",
    uploadedById: payload.uploadedById || payload.teacherId || "",
    uploadedByName: payload.uploadedByName || payload.teacherName || "",
  });
}

module.exports = {
  resourceService,
  createResource,
};
