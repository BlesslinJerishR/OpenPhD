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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../entities");
let UsersService = class UsersService {
    users;
    constructor(users) {
        this.users = users;
    }
    async findById(id) {
        const user = await this.users.findOne({ where: { id } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async findByEmail(email) {
        return this.users.findOne({ where: { email: email.toLowerCase() } });
    }
    async updateProfile(id, dto) {
        await this.users.update(id, dto);
        return this.findById(id);
    }
    async publicProfile(id) {
        const user = await this.findById(id);
        return {
            id: user.id,
            fullName: user.fullName,
            displayName: user.displayName,
            orcid: user.orcid,
            institution: user.institution,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
        };
    }
    async listPublic() {
        const [users, total] = await this.users.findAndCount({
            where: { isActive: true },
            order: { createdAt: 'DESC' },
            take: 50,
        });
        return {
            total,
            items: users.map((u) => ({
                id: u.id,
                fullName: u.fullName,
                displayName: u.displayName,
                institution: u.institution,
                avatarUrl: u.avatarUrl,
            })),
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map