"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const platform_fastify_1 = require("@nestjs/platform-fastify");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const path_1 = require("path");
const multipart_1 = __importDefault(require("@fastify/multipart"));
const app_module_1 = require("./app.module");
async function bootstrap() {
    const adapter = new platform_fastify_1.FastifyAdapter({ trustProxy: true, bodyLimit: 52428800 });
    await adapter.register(multipart_1.default, {
        limits: { fileSize: 104857600 },
    });
    adapter.useStaticAssets({
        root: (0, path_1.join)(process.cwd(), 'uploads'),
        prefix: '/uploads/',
    });
    const app = await core_1.NestFactory.create(app_module_1.AppModule, adapter, {
        bufferLogs: true,
    });
    const config = app.get(config_1.ConfigService);
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));
    app.enableCors({
        origin: config.get('APP_CORS_ORIGIN', 'http://localhost:3000'),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    });
    const port = config.get('APP_PORT', 4000);
    await app.listen(port, '0.0.0.0');
    common_1.Logger.log(`OpenPhD backend running on http://localhost:${port}/api`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map