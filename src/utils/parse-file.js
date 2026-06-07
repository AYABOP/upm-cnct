const { Parse, initializeParseClient } = require("../config/parse-client");

initializeParseClient();

async function createParseFile({ fileName, base64 }) {
  if (!fileName || !base64) {
    return null;
  }

  const normalizedBase64 = String(base64).includes(",")
    ? String(base64).split(",").pop()
    : String(base64);

  const file = new Parse.File(fileName, { base64: normalizedBase64 });
  await file.save();
  return file;
}

module.exports = {
  createParseFile,
};
