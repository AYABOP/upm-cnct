const Parse = require("parse/node");
const { getEnv } = require("./env");

let initialized = false;

function initializeParseClient() {
  if (initialized) {
    return Parse;
  }

  Parse.initialize(
    getEnv("APP_ID", "myAppId"),
    null,
    getEnv("MASTER_KEY", "myMasterKey")
  );
  Parse.serverURL = getEnv("SERVER_URL", "http://localhost:1337/parse");
  initialized = true;

  return Parse;
}

module.exports = {
  Parse,
  initializeParseClient,
};
