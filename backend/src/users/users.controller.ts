import { Body, Controller, DefaultValuePipe, Delete, ForbiddenException, Get, Param, ParseFilePipe, ParseIntPipe, ParseUUIDPipe, Patch, Put, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { UpdateStateDto, UpdatePasswordDto, UpdateUserDto, UpdateRoleDto, StrictPasswordDto, PaginationDto } from "./dtos/user.dto.js";
import { Admin } from "../auth/decorator/admin.decorator.js";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { UserProfileResDto, UserResDto, UsersListResDto } from "./dtos/response.dto.js";
import { MessageResDto } from "../common/response.dto.js";
import { GetUsersResDto, TotalUsersResDto } from "./dtos/get-users.dto.js";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { Owner } from "../auth/decorator/owner.decorator.js";
import { Role } from "../generated/prisma/enums.js";

@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) { }

  @Get("me")
  @ApiOperation({ summary: "Get authenticated user info's" })
  @ApiResponse({ type: UserResDto })
  getCurrent(@User("id") id: string) {
    return this.usersService.findById(id);
  }

  @Get("profile/:username")
  @ApiOperation({ summary: "Get user info's by id" })
  @ApiResponse({ type: UserProfileResDto })
  getUser(@User("id") id: string, @Param("username") username: string) {
    return this.usersService.findProfileByUsername(id, username);
  }

  @Patch("me")
  @ApiOperation({ summary: "Update authenticated user info's" })
  @ApiResponse({ type: MessageResDto })
  updateCurrentData(@User("id") id: string, @Body() data: UpdateUserDto) {
    return this.usersService.updateData(id, data);
  }

  @Patch("me/change-password")
  @ApiOperation({ summary: "Change password (email/password accounts)" })
  @ApiResponse({ type: MessageResDto })
  updateCurrentPass(@User("id") id: string, @Body() data: UpdatePasswordDto) {
    return this.usersService.updatePassword(id, data);
  }

  @Patch("me/set-password")
  @ApiOperation({ summary: "Set password (Google OAuth accounts without password)" })
  @ApiResponse({ type: MessageResDto })
  setCurrentPass(@User("id") id: string, @Body() data: StrictPasswordDto) {
    return this.usersService.setPassword(id, data);
  }

  @Delete("me")
  @ApiOperation({ summary: "Delete authenticated user info's" })
  @ApiResponse({ type: MessageResDto })
  deleteCurrent(@User("id") id: string) {
    return this.usersService.remove(id);
  }

  @Patch(":id/role")
  @Owner()
  @ApiOperation({ summary: "Change user role ( USER, ADMIN ) BY OWNER ONLY" })
  @ApiResponse({ type: MessageResDto })
  updateRole(@User("id") currentId: string, @Param("id", ParseUUIDPipe) id: string, @Body() data: UpdateRoleDto) {
    if (id === currentId) throw new ForbiddenException("You cannot change your own role");
    return this.usersService.updateRole(id, data.role);
  }

  @Patch(":id/state")
  @Admin()
  @ApiOperation({ summary: "Block or unblock user BY ADMIN OR OWNER ONLY" })
  @ApiResponse({ type: MessageResDto })
  updateState(@User("id") currentId: string, @User("role") currentRole: Role, @Param("id", ParseUUIDPipe) id: string, @Body() data: UpdateStateDto) {
    if (id === currentId) throw new ForbiddenException("You cannot change your own state");
    return this.usersService.updateState(currentRole, id, data.isBlocked);
  }

  @Delete(":id")
  @Owner()
  @ApiOperation({ summary: "Delete user BY OWNER ONLY" })
  @ApiResponse({ type: MessageResDto })
  deleteUserById(@User("id") currentId: string, @Param("id", ParseUUIDPipe) id: string) {
    if (id === currentId) throw new ForbiddenException("You cannot delete your own account from here");
    return this.usersService.remove(id);
  }

  @Get()
  @ApiResponse({ type: GetUsersResDto })
  getUsersByQuery(
    @User("id") id: string,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("q") q?: string,
  ) {
    return this.usersService.getUsersByQuery(q, page, id);
  }

  @Get("number-users")
  @ApiResponse({ type: TotalUsersResDto })
  numberOfUsersByQuery(@User("id") id: string, @Query("q") q?: string) {
    return this.usersService.numberOfUsersByQuery(q, id);
  }

  @Put("me/avatar")
  @UseInterceptors(FileInterceptor('avatar', {
    storage: memoryStorage(),
    limits: {
      fileSize: 2 * 1024 * 1024,
      fields: 0
    }
  }))
  uploadAvatar(
    @UploadedFile(ParseFilePipe) avatar: Express.Multer.File,
    @User('id') userId: string
  ) {
    return this.usersService.uploadAvatarBy(avatar, userId);
  }

  @Delete("me/avatar")
  resetAvatar(
    @User('id') userId: string
  ) {
    return this.usersService.resetAvatarBy(userId);
  }

  @Get("all/users")
  @Admin()
  @ApiResponse({ type: UsersListResDto })
  getUsers(@Query() query: PaginationDto) {
    return this.usersService.findAll(query)
  }

  @Get("all/admins")
  @Owner()
  @ApiResponse({ type: UsersListResDto })
  getAdmins(@Query() query: PaginationDto) {
    return this.usersService.findAll(query, Role.ADMIN)
  }

  @Get("suggestions")
  @ApiResponse({ type: GetUsersResDto })
  suggestions(@User('id') userId: string) {
    return this.usersService.suggestions(userId)
  }
}
