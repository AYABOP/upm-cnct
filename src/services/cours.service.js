const { BaseParseService } = require("./base-parse.service");
const { Parse } = require("../config/parse-client");
const { CLASSES } = require("../config/classes");

const coursModel = {
  className: CLASSES.COURSE,
  defaultIncludes: ["professeur", "filiere"],
};

const coursService = new BaseParseService(coursModel.className, coursModel.defaultIncludes);

async function listForStudent(studentId, options = {}) {
  const { limit = 100 } = options;

  // Get student info to find their filiere
  const studentQuery = new Parse.Query(Parse.User);
  const student = await studentQuery.get(studentId, { useMasterKey: true });
  const filiereId = student.get("filiere")?.id || student.get("filiereId");

  if (!filiereId) {
    return [];
  }

  const query = new Parse.Query(CLASSES.COURSE);
  query.equalTo("filiere", { __type: "Pointer", className: CLASSES.FILIERE, objectId: filiereId });
  query.include(["professeur", "documents"]);
  query.limit(limit);
  query.ascending("nom");

  const items = await query.find({ useMasterKey: true });

  return items.map((item) => {
    const professeur = item.get("professeur");
    const documents = item.get("documents") || [];

    return {
      id: item.id,
      matiere: item.get("nom"),
      professeur: professeur
        ? `${professeur.get("firstName") || ""} ${professeur.get("lastName") || ""}`.trim()
        : "Non assigné",
      description: item.get("description"),
      documents: documents.map((doc) => ({
        nom: doc.nom || doc.name,
        url: doc.url,
        type: doc.type,
      })),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  });
}

module.exports = {
  coursService,
  listForStudent,
};
