import { readdirSync } from "node:fs";
import { basename, dirname } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import Sequelize, { DataTypes } from "sequelize";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = {};

// Database connection options.
//
// DB_SSL is disabled by default because the Docker Compose database does not
// use TLS. Managed providers (Render, Supabase, Railway, ...) usually require
// SSL, so set DB_SSL=true there. Set DB_LOGGING=true to print SQL statements.
const config = {
  logging: process.env.DB_LOGGING === "true" ? console.log : false,
  ...(process.env.DB_SSL === "true"
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
    : {}),
};

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. See backend/.env.example.");
}

// connect to the database
const sequelize = new Sequelize(process.env.DATABASE_URL, config);

// find all files in ./models/ that end in `.model.js`
const files = readdirSync(__dirname).filter(
  (file) =>
    file.indexOf(".") !== 0 &&
    file !== basename(__filename) &&
    file.slice(-9) === ".model.js"
);

// dynamically import and initialize all models
// model.default is the exported default function
await Promise.all(
  files.map(async (file) => {
    const model = await import(`./${file}`);
    if (!model.default) {
      return;
    }

    const namedModel = model.default(sequelize, DataTypes);
    db[namedModel.name] = namedModel;
  })
);

// call the .associate() method on all models
Object.keys(db).forEach((key) => {
  if ("associate" in db[key]) {
    db[key].associate(db);
  }
});

export { sequelize };

export default db;
