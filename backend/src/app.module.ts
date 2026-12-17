import { Module } from "@nestjs/common";
import { UsersModule } from "./users/users.module.js";
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from "@nestjs/config";
import { FriendReqtModule } from "./friendReq/friendReq.module.js";
import { FriendsModule } from "./friends/friends.module.js";
import { ActivityLogsModule } from "./activityLogs/activityLogs.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { CategoriesModule } from "./categories/categories.module.js";
import { FilesModule } from "./files/files.module.js";
import { DashboardModule } from "./dashboard/dashboard.module.js";
import { RoomsModule } from "./rooms/rooms.module.js"
import { NoteModule } from "./notes/note.module.js";
import { ChatModule } from "./chat/chat.module.js";

@Module({
  imports: [
    AuthModule,
    UsersModule,
    FriendReqtModule,
    FriendsModule,
    ActivityLogsModule,
    PrismaModule,
    NoteModule,
    CategoriesModule,
    FilesModule,
    DashboardModule,
    ChatModule,
    RoomsModule,
    ConfigModule.forRoot({ isGlobal: true,
        envFilePath: '.env',
     })
  ],
})
export class AppModule {}
