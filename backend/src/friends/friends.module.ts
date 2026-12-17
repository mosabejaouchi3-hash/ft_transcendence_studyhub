import { Module } from "@nestjs/common";
import { FriendsController } from "./friends.controller.js";
import { FriendsService } from "./friends.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { StatusModule } from "../statusUser/status.model.js";
import { ChatModule } from "../chat/chat.module.js";

@Module({
	controllers: [FriendsController],
	providers: [FriendsService],
	imports: [PrismaModule, StatusModule, ChatModule]
})
export class FriendsModule { }