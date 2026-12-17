import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";
import * as argon2 from "argon2";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class OwnerUserSeeder implements OnApplicationBootstrap {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  async onApplicationBootstrap() {
    const existing = await this.prisma.user.findFirst({
      where: { role: 'OWNER' },
      select: { id: true },
    });

    if (existing)
      return;

    const email = this.configService.getOrThrow<string>("OWNER_EMAIL");
    const password = this.configService.getOrThrow<string>("OWNER_PASSWORD"); 

    await this.prisma.user.create({
      data: {
        fullname: "owner user",
        username: "owner",
        email,
        password: await argon2.hash(password),
        role: 'OWNER',
      },
    });
  }
}