"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv_1 = require("dotenv");
const user_entity_1 = require("./entities/user.entity");
const paper_entity_1 = require("./entities/paper.entity");
const paper_version_entity_1 = require("./entities/paper-version.entity");
const paper_attestation_entity_1 = require("./entities/paper-attestation.entity");
const InitSchema_1 = require("./migrations/InitSchema");
(0, dotenv_1.config)();
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'openphd',
    entities: [user_entity_1.User, paper_entity_1.Paper, paper_version_entity_1.PaperVersion, paper_attestation_entity_1.PaperAttestation],
    migrations: [InitSchema_1.InitSchema1719900000000],
    synchronize: false,
    logging: false,
    timezone: 'Z',
});
//# sourceMappingURL=data-source.js.map