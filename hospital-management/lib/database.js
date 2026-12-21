const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const appDirectory = path.resolve(__dirname, "..");
const configuredPath = process.env.SQLITE_PATH || "./data/hospital.sqlite";
const databasePath = configuredPath === ":memory:"
    ? configuredPath
    : path.resolve(appDirectory, configuredPath);

if (databasePath !== ":memory:") {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
}

const database = new DatabaseSync(databasePath);
database.exec("PRAGMA foreign_keys = ON");
database.exec(
    fs.readFileSync(path.join(appDirectory, "database", "sqlite.sql"), "utf8")
);

module.exports = database;
