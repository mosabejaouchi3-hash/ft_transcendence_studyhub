import { Controller, Get, Param } from "@nestjs/common";
import { StatusService } from "./status.service.js";


@Controller()
export class StatusController{


    constructor(private statusService: StatusService) { }

    @Get('/status/:userId')
    getStatus(
        @Param('userId') id: string
    ) {
        return this.statusService.getStatus(id);
    }

}