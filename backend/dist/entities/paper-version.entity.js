"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaperVersion = void 0;
const typeorm_1 = require("typeorm");
const paper_entity_1 = require("./paper.entity");
let PaperVersion = class PaperVersion {
    id;
    paperId;
    paper;
    version;
    pdfUrl;
    changelog;
    createdAt;
};
exports.PaperVersion = PaperVersion;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PaperVersion.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paper_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], PaperVersion.prototype, "paperId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => paper_entity_1.Paper, (paper) => paper.versions, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'paper_id' }),
    __metadata("design:type", paper_entity_1.Paper)
], PaperVersion.prototype, "paper", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], PaperVersion.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pdf_url', length: 255, nullable: true }),
    __metadata("design:type", String)
], PaperVersion.prototype, "pdfUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PaperVersion.prototype, "changelog", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], PaperVersion.prototype, "createdAt", void 0);
exports.PaperVersion = PaperVersion = __decorate([
    (0, typeorm_1.Entity)('paper_versions')
], PaperVersion);
//# sourceMappingURL=paper-version.entity.js.map