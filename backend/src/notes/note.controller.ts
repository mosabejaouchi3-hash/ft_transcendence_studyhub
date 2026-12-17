import { Controller, Get, Post, Body, Patch, Param, ParseUUIDPipe, Delete, Query } from '@nestjs/common';
import { NotesService } from './note.service.js';
import { CreateCommunityNoteDto, EditsPaginationDto, SearchCommunityNoteDto, UpdateCommunityNoteDto, UpdateNoteDto } from './dtos/notes.dto.js';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MessageResDto } from '../common/response.dto.js';
import { NoteResDto, SearchCommunityNoteResDto } from './dtos/response.dto.js';
import { User } from '../auth/decorator/user.decorator.js';


@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) { }

  // ------------ Room Notes & edits ---------------

  // @Post()
  // @ApiOperation({ summary: "Create note" })
  // @ApiResponse({ type: MessageResDto })
  // create(@Body() createNoteDto: CreateNoteDto) {
  //   return this.notesService.create(createNoteDto);
  // }

  @Get(':roomId')
  @ApiOperation({ summary: "Get note by room id" })
  @ApiResponse({ type: NoteResDto })
  findOne(@Param('roomId', ParseUUIDPipe) roomId: string, @User('id') userId: string) {
    return this.notesService.findByRoomId(roomId, userId);
  }

  @Patch(':noteId')
  @ApiOperation({ summary: "Update note" })
  @ApiResponse({ type: MessageResDto })
  update(@Param('noteId', ParseUUIDPipe) noteId: string, @User('id', ParseUUIDPipe) userId: string, @Body() updateNoteDto: UpdateNoteDto) {
    return this.notesService.update(noteId, userId, updateNoteDto);
  }

  @Get("get-edits/:roomId")
  getEditNote(@Query() query: EditsPaginationDto, @Param("roomId", ParseUUIDPipe) roomId: string, @User("id") userId: string) {
    return this.notesService.getEditNote(query, roomId, userId);
  }

  @Post("send-edits/:roomid")
  sendEditNote(@Param('roomid', ParseUUIDPipe) roomId: string, @User("id") userId: string, @Body() content: UpdateNoteDto) {
    return this.notesService.sendEditNote(roomId, userId, content.content);
  }

  @Delete("delete-edits/:editId")
  deleteEditNote(@Param("editId", ParseUUIDPipe) editId: string, @User("id") userId: string) {
    return this.notesService.deleteEditNote(editId, userId);
  }

  // ------------ Community Notes ---------------

  @Get(':roomId/community')
  @ApiOperation({ summary: "Get community note by room id" })
  @ApiResponse({ type: SearchCommunityNoteResDto })
  findCommunityNote(
    @Query() query: SearchCommunityNoteDto,
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @User('id') userId: string,
  ) {
    return this.notesService.findCommunityNote(query, roomId, userId);
  }

  @Post(':roomId/community')
  @ApiOperation({ summary: "Create community note for room" })
  @ApiResponse({ type: MessageResDto })
  createCommunityNote(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @User('id') userId: string,
    @Body() data: CreateCommunityNoteDto,
  ) {
    return this.notesService.createCommunityNote(roomId, userId, data);
  }

  @Patch(':roomId/community/:communityNoteId')
  @ApiOperation({ summary: "Update community note" })
  @ApiResponse({ type: MessageResDto })
  updateCommunityNote(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @Param('communityNoteId', ParseUUIDPipe) communityNoteId: string,
    @User('id') userId: string,
    @Body() data: UpdateCommunityNoteDto,
  ) {
    return this.notesService.updateCommunityNote(roomId, userId, communityNoteId, data);
  }

  @Delete(':roomId/community/:communityNoteId')
  @ApiOperation({ summary: "Delete community note" })
  @ApiResponse({ type: MessageResDto })
  deleteCommunityNote(
    @Param('roomId', ParseUUIDPipe) roomId: string,
    @Param('communityNoteId', ParseUUIDPipe) communityNoteId: string,
    @User('id') userId: string,
  ) {
    return this.notesService.deleteCommunityNote(roomId, userId, communityNoteId);
  }
}