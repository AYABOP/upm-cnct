require("../src/config/env");

const { MongoClient } = require("mongodb");

const DATABASE_URI = process.env.DATABASE_URI || "mongodb://localhost:27017/dev";

const ROLE_RENAMES = {
  admin_scolarite: "laureat",
  super_admin: "staff_administratif",
};

const PERMISSION_RENAMES = {
  "role:admin_scolarite": "role:laureat",
  "role:super_admin": "role:staff_administratif",
};

function replacePermissionValue(value) {
  if (typeof value === "string") {
    return PERMISSION_RENAMES[value] || value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => replacePermissionValue(item));
  }

  if (value && typeof value === "object") {
    const next = {};
    for (const [key, nestedValue] of Object.entries(value)) {
      const nextKey = PERMISSION_RENAMES[key] || key;
      next[nextKey] = replacePermissionValue(nestedValue);
    }
    return next;
  }

  return value;
}

async function renameRoles(db) {
  for (const [oldName, newName] of Object.entries(ROLE_RENAMES)) {
    const result = await db.collection("_Role").updateOne({ name: oldName }, { $set: { name: newName } });
    console.log(result.matchedCount ? `Role renomme: ${oldName} -> ${newName}` : `Role absent: ${oldName}`);
  }
}

async function migratePermissions(db) {
  const collections = await db.listCollections({}, { nameOnly: true }).toArray();

  for (const { name } of collections) {
    const collection = db.collection(name);
    const documents = await collection
      .find({
        $or: [
          { _rperm: { $in: Object.keys(PERMISSION_RENAMES) } },
          { _wperm: { $in: Object.keys(PERMISSION_RENAMES) } },
          { _acl: { $exists: true } },
        ],
      })
      .toArray();

    for (const document of documents) {
      const updates = {};
      const nextReadPerms = replacePermissionValue(document._rperm);
      const nextWritePerms = replacePermissionValue(document._wperm);
      const nextAcl = replacePermissionValue(document._acl);

      if (JSON.stringify(nextReadPerms) !== JSON.stringify(document._rperm)) {
        updates._rperm = nextReadPerms;
      }

      if (JSON.stringify(nextWritePerms) !== JSON.stringify(document._wperm)) {
        updates._wperm = nextWritePerms;
      }

      if (JSON.stringify(nextAcl) !== JSON.stringify(document._acl)) {
        updates._acl = nextAcl;
      }

      if (Object.keys(updates).length) {
        await collection.updateOne({ _id: document._id }, { $set: updates });
      }
    }
  }

  console.log("ACLs et permissions existantes migrees.");
}

async function main() {
  const client = new MongoClient(DATABASE_URI);
  await client.connect();

  try {
    const db = client.db();
    console.log(`Migration des noms de roles Parse sur ${DATABASE_URI}`);
    await renameRoles(db);
    await migratePermissions(db);
    console.log("Migration terminee.");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Echec du renommage des roles Parse:", error.message);
  process.exitCode = 1;
});
