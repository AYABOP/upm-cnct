require("./src/config/env");

const Parse = require("parse/node");

const APP_ID = process.env.APP_ID || "myAppId";
const MASTER_KEY = process.env.MASTER_KEY || "myMasterKey";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:1337/parse";

Parse.initialize(APP_ID, null, MASTER_KEY);
Parse.serverURL = SERVER_URL;

function schemaFor(className) {
  return new Parse.Schema(className);
}

function addField(schema, field) {
  const { name, type } = field;

  switch (type) {
    case "String":
      schema.addString(name);
      break;
    case "Number":
      schema.addNumber(name);
      break;
    case "Boolean":
      schema.addBoolean(name);
      break;
    case "Date":
      schema.addDate(name);
      break;
    case "File":
      schema.addFile(name);
      break;
    case "Object":
      schema.addObject(name);
      break;
    case "Array":
      schema.addArray(name);
      break;
    case "Pointer":
      schema.addPointer(name, field.targetClass);
      break;
    case "Relation":
      schema.addRelation(name, field.targetClass);
      break;
    default:
      throw new Error(`Unsupported field type "${type}" for ${name}`);
  }
}

function applyFields(schema, fields) {
  for (const field of fields) {
    addField(schema, field);
  }
}

async function ensureClass(definition) {
  const schema = schemaFor(definition.className);
  applyFields(schema, definition.fields);

  try {
    await schema.save({ useMasterKey: true });
  } catch (error) {
    // Parse returns code 103 when the class already exists; in that case we
    // switch to update mode so the script stays safe to rerun.
    if (error.code !== 103) {
      throw error;
    }
    await schema.update({ useMasterKey: true });
  }

  console.log(`Schema ensured: ${definition.className}`);
}

async function ensureUserFields(fields) {
  const schema = schemaFor("_User");
  applyFields(schema, fields);

  await schema.update({ useMasterKey: true });
  console.log("Schema ensured: _User");
}

const userFields = [
  { name: "firstName", type: "String" },
  { name: "lastName", type: "String" },
  { name: "photo", type: "File" },
  { name: "roleLabel", type: "String" },
  { name: "promotion", type: "Pointer", targetClass: "Promotion" },
  { name: "phone", type: "String" },
  { name: "emergencyContact", type: "Object" },
  { name: "status", type: "String" },
  { name: "preferences", type: "Object" },
  { name: "cin", type: "String" },
  { name: "dateNaissance", type: "Date" },
  { name: "adresse", type: "Object" },
  { name: "matricule", type: "String" },
  { name: "filiere", type: "Pointer", targetClass: "Filiere" },
  { name: "programme", type: "Pointer", targetClass: "Programme" },
  { name: "niveau", type: "String" },
];

const schemaDefinitions = [
  {
    className: "AnneeAcademique",
    fields: [
      { name: "code", type: "String" },
      { name: "label", type: "String" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "joursFeries", type: "Array" },
      { name: "vacances", type: "Array" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Filiere",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "description", type: "String" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Programme",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "niveau", type: "String" },
      { name: "diplome", type: "String" },
      { name: "filiere", type: "Pointer", targetClass: "Filiere" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Promotion",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "anneeDebut", type: "Number" },
      { name: "anneeFin", type: "Number" },
      { name: "programme", type: "Pointer", targetClass: "Programme" },
      { name: "anneeAcademique", type: "Pointer", targetClass: "AnneeAcademique" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Groupe",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "promotion", type: "Pointer", targetClass: "Promotion" },
      { name: "section", type: "Pointer", targetClass: "Section" },
      { name: "etudiants", type: "Relation", targetClass: "_User" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Section",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "promotion", type: "Pointer", targetClass: "Promotion" },
      { name: "responsable", type: "Pointer", targetClass: "_User" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Salle",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "capacite", type: "Number" },
      { name: "equipements", type: "Array" },
      { name: "disponible", type: "Boolean" },
    ],
  },
  {
    className: "Module",
    fields: [
      { name: "code", type: "String" },
      { name: "intitule", type: "String" },
      { name: "description", type: "String" },
      { name: "coefficient", type: "Number" },
      { name: "programme", type: "Pointer", targetClass: "Programme" },
      { name: "promotion", type: "Pointer", targetClass: "Promotion" },
      { name: "groupes", type: "Relation", targetClass: "Groupe" },
      { name: "enseignantResponsable", type: "Pointer", targetClass: "_User" },
      { name: "enseignants", type: "Relation", targetClass: "_User" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Session",
    fields: [
      { name: "type", type: "String" },
      { name: "nom", type: "String" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "anneeAcademique", type: "Pointer", targetClass: "AnneeAcademique" },
      { name: "verrouillee", type: "Boolean" },
    ],
  },
  {
    className: "Seance",
    fields: [
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "module", type: "Pointer", targetClass: "Module" },
      { name: "promotion", type: "Pointer", targetClass: "Promotion" },
      { name: "groupe", type: "Pointer", targetClass: "Groupe" },
      { name: "section", type: "Pointer", targetClass: "Section" },
      { name: "enseignant", type: "Pointer", targetClass: "_User" },
      { name: "salle", type: "Pointer", targetClass: "Salle" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "statut", type: "String" },
      { name: "supportAssocie", type: "Pointer", targetClass: "Ressource" },
    ],
  },
  {
    className: "Echeance",
    fields: [
      { name: "etudiant", type: "Pointer", targetClass: "_User" },
      { name: "programme", type: "Pointer", targetClass: "Programme" },
      { name: "libelle", type: "String" },
      { name: "montant", type: "Number" },
      { name: "dateEcheance", type: "Date" },
      { name: "statut", type: "String" },
      { name: "soldeRestant", type: "Number" },
      { name: "bourseMontant", type: "Number" },
      { name: "remiseMontant", type: "Number" },
    ],
  },
  {
    className: "Note",
    fields: [
      { name: "etudiant", type: "Pointer", targetClass: "_User" },
      { name: "module", type: "Pointer", targetClass: "Module" },
      { name: "session", type: "Pointer", targetClass: "Session" },
      { name: "valeur", type: "Number" },
      { name: "coefficient", type: "Number" },
      { name: "commentaire", type: "String" },
      { name: "publiee", type: "Boolean" },
      { name: "verrouillee", type: "Boolean" },
    ],
  },
  {
    className: "Absence",
    fields: [
      { name: "etudiant", type: "Pointer", targetClass: "_User" },
      { name: "seance", type: "Pointer", targetClass: "Seance" },
      { name: "statut", type: "String" },
      { name: "motif", type: "String" },
      { name: "commentaire", type: "String" },
      { name: "justifiee", type: "Boolean" },
      { name: "tauxImpact", type: "Number" },
    ],
  },
  {
    className: "Justificatif",
    fields: [
      { name: "absence", type: "Pointer", targetClass: "Absence" },
      { name: "fichier", type: "File" },
      { name: "commentaire", type: "String" },
      { name: "statut", type: "String" },
      { name: "validePar", type: "Pointer", targetClass: "_User" },
      { name: "dateValidation", type: "Date" },
    ],
  },
  {
    className: "Publication",
    fields: [
      { name: "titre", type: "String" },
      { name: "contenu", type: "String" },
      { name: "type", type: "String" },
      // Keep the existing text field for compatibility with the current DB.
      { name: "categorie", type: "String" },
      { name: "categorieRef", type: "Pointer", targetClass: "CategoriePublication" },
      { name: "auteur", type: "Pointer", targetClass: "_User" },
      { name: "datePublication", type: "Date" },
      { name: "datePlanification", type: "Date" },
      { name: "dateEvenement", type: "Date" },
      { name: "lieu", type: "String" },
      { name: "piecesJointes", type: "Array" },
      { name: "publiee", type: "Boolean" },
    ],
  },
  {
    className: "CategoriePublication",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "description", type: "String" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Evenement",
    fields: [
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "categorie", type: "String" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "lieu", type: "String" },
      { name: "organisateur", type: "Pointer", targetClass: "_User" },
      { name: "capacite", type: "Number" },
      { name: "inscriptionOuverte", type: "Boolean" },
      { name: "publication", type: "Pointer", targetClass: "Publication" },
    ],
  },
  {
    className: "InscriptionEvenement",
    fields: [
      { name: "evenement", type: "Pointer", targetClass: "Evenement" },
      { name: "utilisateur", type: "Pointer", targetClass: "_User" },
      { name: "statut", type: "String" },
      { name: "dateInscription", type: "Date" },
      { name: "qrCode", type: "String" },
    ],
  },
  {
    className: "Notification",
    fields: [
      { name: "titre", type: "String" },
      { name: "message", type: "String" },
      { name: "type", type: "String" },
      { name: "destinataire", type: "Pointer", targetClass: "_User" },
      { name: "lu", type: "Boolean" },
      { name: "dateEnvoi", type: "Date" },
      { name: "canal", type: "String" },
      { name: "metadata", type: "Object" },
    ],
  },
  {
    className: "Conversation",
    fields: [
      { name: "titre", type: "String" },
      { name: "type", type: "String" },
      { name: "participants", type: "Relation", targetClass: "_User" },
      { name: "dernierMessageAt", type: "Date" },
      { name: "active", type: "Boolean" },
    ],
  },
  {
    className: "Message",
    fields: [
      { name: "conversation", type: "Pointer", targetClass: "Conversation" },
      { name: "auteur", type: "Pointer", targetClass: "_User" },
      { name: "contenu", type: "String" },
      { name: "piecesJointes", type: "Array" },
      { name: "luPar", type: "Relation", targetClass: "_User" },
      { name: "type", type: "String" },
    ],
  },
  {
    className: "Paiement",
    fields: [
      { name: "etudiant", type: "Pointer", targetClass: "_User" },
      { name: "echeance", type: "Pointer", targetClass: "Echeance" },
      { name: "montant", type: "Number" },
      { name: "mode", type: "String" },
      { name: "reference", type: "String" },
      { name: "datePaiement", type: "Date" },
      { name: "statut", type: "String" },
      { name: "recu", type: "File" },
      { name: "detailsTransaction", type: "Object" },
    ],
  },
  {
    className: "BourseRemise",
    fields: [
      { name: "etudiant", type: "Pointer", targetClass: "_User" },
      { name: "type", type: "String" },
      { name: "libelle", type: "String" },
      { name: "montant", type: "Number" },
      { name: "pourcentage", type: "Number" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "statut", type: "String" },
    ],
  },
  {
    className: "Ressource",
    fields: [
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "module", type: "Pointer", targetClass: "Module" },
      { name: "chapitre", type: "String" },
      { name: "fichier", type: "File" },
      { name: "urlExterne", type: "String" },
      { name: "version", type: "Number" },
      { name: "visibilite", type: "String" },
      { name: "telechargements", type: "Number" },
    ],
  },
  {
    className: "DemandeAdmin",
    fields: [
      { name: "demandeur", type: "Pointer", targetClass: "_User" },
      { name: "type", type: "String" },
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "statut", type: "String" },
      { name: "priorite", type: "String" },
      { name: "assigneA", type: "Pointer", targetClass: "_User" },
      { name: "slaAt", type: "Date" },
      { name: "piecesJointes", type: "Array" },
    ],
  },
  {
    className: "Club",
    fields: [
      { name: "nom", type: "String" },
      { name: "description", type: "String" },
      { name: "responsable", type: "Pointer", targetClass: "_User" },
      { name: "membres", type: "Relation", targetClass: "_User" },
      { name: "actif", type: "Boolean" },
    ],
  },
  {
    className: "Annonce",
    fields: [
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "categorie", type: "String" },
      { name: "auteur", type: "Pointer", targetClass: "_User" },
      { name: "prix", type: "Number" },
      { name: "statut", type: "String" },
      { name: "piecesJointes", type: "Array" },
      { name: "moderee", type: "Boolean" },
    ],
  },
  {
    className: "Sondage",
    fields: [
      { name: "titre", type: "String" },
      { name: "description", type: "String" },
      { name: "questions", type: "Array" },
      { name: "cibleRole", type: "String" },
      { name: "dateDebut", type: "Date" },
      { name: "dateFin", type: "Date" },
      { name: "publie", type: "Boolean" },
      { name: "auteur", type: "Pointer", targetClass: "_User" },
    ],
  },
  {
    className: "ReponseSondage",
    fields: [
      { name: "sondage", type: "Pointer", targetClass: "Sondage" },
      { name: "repondant", type: "Pointer", targetClass: "_User" },
      { name: "reponses", type: "Object" },
      { name: "dateReponse", type: "Date" },
    ],
  },
  {
    className: "ModeleDocument",
    fields: [
      { name: "code", type: "String" },
      { name: "nom", type: "String" },
      { name: "type", type: "String" },
      { name: "contenu", type: "String" },
      { name: "version", type: "Number" },
      { name: "actif", type: "Boolean" },
    ],
  },
  {
    className: "AuditLog",
    fields: [
      { name: "acteur", type: "Pointer", targetClass: "_User" },
      { name: "action", type: "String" },
      { name: "classeCible", type: "String" },
      { name: "objetIdCible", type: "String" },
      { name: "avant", type: "Object" },
      { name: "apres", type: "Object" },
      { name: "metadata", type: "Object" },
      { name: "ip", type: "String" },
    ],
  },
  {
    className: "SystemeConfig",
    fields: [
      { name: "cle", type: "String" },
      { name: "valeur", type: "Object" },
      { name: "categorie", type: "String" },
      { name: "description", type: "String" },
      { name: "modifiable", type: "Boolean" },
    ],
  },
];

async function main() {
  console.log(`Connecting to ${SERVER_URL}`);

  await ensureUserFields(userFields);

  for (const definition of schemaDefinitions) {
    await ensureClass(definition);
  }

  console.log("All schemas have been created or updated.");
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Schema initialization failed:", error);
    process.exit(1);
  });
}
