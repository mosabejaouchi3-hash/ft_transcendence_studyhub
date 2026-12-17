import { Injectable } from "@nestjs/common";

@Injectable()
export class StatusService {

    activeUsers = new Map<string, Set<string>>();

    getStatus(userId: string)
    {
        return this.activeUsers.has(userId);
    }

}