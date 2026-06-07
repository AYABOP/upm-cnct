const path = require("path");
const { ParseServer } = require("parse-server");
const ParseDashboard = require("parse-dashboard");
const { getEnv } = require("./env");

function createParseServer() {
  return new ParseServer({
    databaseURI: getEnv("DATABASE_URI", "mongodb://localhost:27017/dev"),
    appId: getEnv("APP_ID", "myAppId"),
    masterKey: getEnv("MASTER_KEY", "myMasterKey"),
    serverURL: getEnv("SERVER_URL", "http://localhost:1337/parse"),
    publicServerURL: getEnv("SERVER_URL", "http://localhost:1337/parse"),
    cloud: path.join(__dirname, "../../cloud/main.js"),
    fileUpload: {
      allowedFileUrlDomains: [],
    },
    pages: {
      encodePageParamHeaders: true,
    },
    readOnlyMasterKeyIps: ["127.0.0.1", "::1"],
    requestComplexity: {
      includeDepth: 10,
      includeCount: 100,
      subqueryDepth: 10,
      queryDepth: 10,
      graphQLDepth: 20,
      graphQLFields: 200,
      batchRequestLimit: 100,
    },
    protectedFieldsOwnerExempt: false,
    protectedFieldsTriggerExempt: true,
    protectedFieldsSaveResponseExempt: false,
  });
}

function createParseDashboard() {
  return new ParseDashboard(
    {
      apps: [
        {
          serverURL: getEnv("SERVER_URL", "http://localhost:1337/parse"),
          appId: getEnv("APP_ID", "myAppId"),
          masterKey: getEnv("MASTER_KEY", "myMasterKey"),
          appName: getEnv("APP_NAME", "UPM Backend"),
        },
      ],
      users: [
        {
          user: getEnv("DASHBOARD_USER", "admin"),
          pass: getEnv("DASHBOARD_PASS", "admin123"),
        },
      ],
    },
    {
      allowInsecureHTTP: true,
    }
  );
}

module.exports = {
  createParseServer,
  createParseDashboard,
};
