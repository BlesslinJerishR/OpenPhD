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
exports.PaperAttestation = void 0;
const typeorm_1 = require("typeorm");
const paper_entity_1 = require("./paper.entity");
const user_entity_1 = require("./user.entity");
let PaperAttestation = class PaperAttestation {
    id;
    paperId;
    paper;
    userId;
    user;
    statement;
    signatureHash;
    signedAt;
    createdAt;
};
exports.PaperAttestation = PaperAttestation;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PaperAttestation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paper_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], PaperAttestation.prototype, "paperId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => paper_entity_1.Paper, (paper) => paper.attestations, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'paper_id' }),
    __metadata("design:type", paper_entity_1.Paper)
], PaperAttestation.prototype, "paper", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], PaperAttestation.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.attestations, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], PaperAttestation.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], PaperAttestation.prototype, "statement", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'signature_hash', length: 128, nullable: true }),
    __metadata("design:type", String)
], PaperAttestation.prototype, "signatureHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'signed_at', type: 'datetime' }),
    __metadata("design:type", Date)
], PaperAttestation.prototype, "signedAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], PaperAttestation.prototype, "createdAt", void 0);
exports.PaperAttestation = PaperAttestation = __decorate([
    (0, typeorm_1.Entity)('paper_attestations')
], PaperAttestation);
//# sourceMappingURL=paper-attestation.entity.js.map