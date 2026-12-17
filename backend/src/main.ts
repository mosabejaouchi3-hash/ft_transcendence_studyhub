import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ResponseExceptionFilter } from "./common/response.filter.js";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "node:path";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });

  app.useBodyParser('json', { limit: '2mb' });

  app.useStaticAssets(join(process.cwd(), "uploads", "avatars"), { prefix: "/avatars/" });

  app.setGlobalPrefix("api");

  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new ResponseExceptionFilter());

  const configService = app.get(ConfigService);

  if (configService.get<string>("NODE_ENV") !== "production") {
    const config = new DocumentBuilder()
      .setTitle("StudyHub")
      .setVersion("1.0")
      .addBearerAuth(
        { type: "http", scheme: "bearer", bearerFormat: "JWT", name: "Authorization", in: "header" },
        "JWT-auth",
      )
      .addSecurityRequirements("JWT-auth")
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api", app, documentFactory, {
      swaggerOptions: {
        operationsSorter: (a: any, b: any) => {
          const order = ["get", "post", "patch", "put", "delete"];

          return order.indexOf(a.get("method")) - order.indexOf(b.get("method"));
        },
      },
    });
  }

  const port = configService.get<number>("PORT") || 3001;

  await app.listen(port);
}
await bootstrap();
