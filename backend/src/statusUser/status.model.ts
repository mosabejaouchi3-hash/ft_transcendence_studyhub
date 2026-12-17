import { Module } from "@nestjs/common";
import { StatusService } from "./status.service.js";
import { StatusController } from "./status.controller.js";

@Module({
    providers: [StatusService],
    controllers: [StatusController],
    exports: [StatusService],
})
export class StatusModule { }