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
exports.Paper = exports.PaperStatus = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const paper_version_entity_1 = require("./paper-version.entity");
const paper_attestation_entity_1 = require("./paper-attestation.entity");
var PaperStatus;
(function (PaperStatus) {
    PaperStatus["DRAFT"] = "draft";
    PaperStatus["SUBMITTED"] = "submitted";
    PaperStatus["SELF_APPROVED"] = "selfApproved";
    PaperStatus["PUBLISHED"] = "published";
    PaperStatus["ARCHIVED"] = "archived";
})(PaperStatus || (exports.PaperStatus = PaperStatus = {}));
let Paper = class Paper {
    id;
    userId;
    author;
    title;
    abstract;
    doi;
    keywords;
    authors;
    fieldOfStudy;
    language;
    status;
    pdfUrl;
    sourceUrl;
    version;
    isFeatured;
    viewsCount;
    downloadsCount;
    citationsCount;
    publishedAt;
    createdAt;
    updatedAt;
    versions;
    attestations;
};
exports.Paper = Paper;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Paper.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Paper.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.papers, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Paper.prototype, "author", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 320 }),
    __metadata("design:type", String)
], Paper.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Paper.prototype, "abstract", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 128, nullable: true }),
    __metadata("design:type", String)
], Paper.prototype, "doi", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json' }),
    __metadata("design:type", Array)
], Paper.prototype, "keywords", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'simple-json' }),
    __metadata("design:type", Array)
], Paper.prototype, "authors", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'field_of_study', length: 128, nullable: true }),
    __metadata("design:type", String)
], Paper.prototype, "fieldOfStudy", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 64, default: 'English' }),
    __metadata("design:type", String)
], Paper.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PaperStatus, default: PaperStatus.DRAFT }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Paper.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pdf_url', length: 255, nullable: true }),
    __metadata("design:type", String)
], Paper.prototype, "pdfUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'source_url', length: 255, nullable: true }),
    __metadata("design:type", String)
], Paper.prototype, "sourceUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 1 }),
    __metadata("design:type", Number)
], Paper.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_featured', default: false }),
    __metadata("design:type", Boolean)
], Paper.prototype, "isFeatured", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'views_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Paper.prototype, "viewsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'downloads_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Paper.prototype, "downloadsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'citations_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Paper.prototype, "citationsCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_at', type: 'datetime', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", Date)
], Paper.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Paper.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Paper.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => paper_version_entity_1.PaperVersion, (v) => v.paper, { cascade: true }),
    __metadata("design:type", Array)
], Paper.prototype, "versions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => paper_attestation_entity_1.PaperAttestation, (a) => a.paper, { cascade: true }),
    __metadata("design:type", Array)
], Paper.prototype, "attestations", void 0);
exports.Paper = Paper = __decorate([
    (0, typeorm_1.Entity)('papers')
], Paper);
//# sourceMappingURL=paper.entity.js.map