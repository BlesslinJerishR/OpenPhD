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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PapersController = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const papers_service_1 = require("./papers.service");
const create_paper_dto_1 = require("./dto/create-paper.dto");
const update_paper_dto_1 = require("./dto/update-paper.dto");
const attest_dto_1 = require("./dto/attest.dto");
const new_version_dto_1 = require("./dto/new-version.dto");
const query_papers_dto_1 = require("./dto/query-papers.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const uploads_service_1 = require("../uploads/uploads.service");
const entities_1 = require("../../entities");
let PapersController = class PapersController {
    papers;
    uploads;
    constructor(papers, uploads) {
        this.papers = papers;
        this.uploads = uploads;
    }
    list(query) {
        return this.papers.listPublished(query);
    }
    fields() {
        return { items: this.papers.listFields() };
    }
    mine(user) {
        return this.papers.listMine(user.id);
    }
    async detail(id) {
        return this.papers.getPublished(id);
    }
    versions(id) {
        return this.papers.getVersions(id);
    }
    manageDetail(id, user) {
        return this.papers.getOwnedDetail(id, user.id);
    }
    async download(id, res) {
        const detail = await this.papers.getPublished(id);
        if (!detail.pdfUrl)
            throw new common_1.BadRequestException('No PDF available');
        const filepath = await this.uploads.getLocalPath(detail.pdfUrl);
        await this.papers.trackDownload(id);
        const filename = `${detail.title.replace(/[^a-z0-9]+/gi, ' ').trim().slice(0, 60)}.pdf`;
        res.header('Content-Disposition', `attachment; filename="${filename}"`);
        res.header('Content-Type', 'application/pdf');
        const stream = (0, fs_1.createReadStream)(filepath);
        return res.send(stream);
    }
    create(user, dto) {
        return this.papers.create(user.id, dto);
    }
    update(id, user, dto) {
        return this.papers.update(id, user.id, dto);
    }
    submit(id, user) {
        return this.papers.submit(id, user.id);
    }
    attest(id, user, dto) {
        return this.papers.attest(id, user.id, dto);
    }
    publish(id, user) {
        return this.papers.publish(id, user.id);
    }
    newVersion(id, user, dto) {
        return this.papers.newVersion(id, user.id, dto);
    }
    archive(id, user) {
        return this.papers.archive(id, user.id);
    }
    remove(id, user) {
        return this.papers.remove(id, user.id);
    }
};
exports.PapersController = PapersController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_papers_dto_1.QueryPapersDto]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "list", null);
__decorate([
    (0, common_1.Get)('fields'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "fields", null);
__decorate([
    (0, common_1.Get)('mine'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "mine", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PapersController.prototype, "detail", null);
__decorate([
    (0, common_1.Get)(':id/versions'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "versions", null);
__decorate([
    (0, common_1.Get)(':id/detail'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "manageDetail", null);
__decorate([
    (0, common_1.Get)(':id/download'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PapersController.prototype, "download", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [entities_1.User, create_paper_dto_1.CreatePaperDto]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User,
        update_paper_dto_1.UpdatePaperDto]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "submit", null);
__decorate([
    (0, common_1.Post)(':id/attest'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User,
        attest_dto_1.AttestDto]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "attest", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "publish", null);
__decorate([
    (0, common_1.Post)(':id/versions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User,
        new_version_dto_1.NewVersionDto]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "newVersion", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "archive", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, entities_1.User]),
    __metadata("design:returntype", void 0)
], PapersController.prototype, "remove", null);
exports.PapersController = PapersController = __decorate([
    (0, common_1.Controller)('papers'),
    __metadata("design:paramtypes", [papers_service_1.PapersService,
        uploads_service_1.UploadsService])
], PapersController);
//# sourceMappingURL=papers.controller.js.map