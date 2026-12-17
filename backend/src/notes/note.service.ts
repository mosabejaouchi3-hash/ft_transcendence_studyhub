import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  CreateCommunityNoteDto,
  EditsPaginationDto,
  SearchCommunityNoteDto,
  UpdateCommunityNoteDto,
  UpdateNoteDto,
} from "./dtos/notes.dto.js";
import { Prisma } from "../generated/prisma/client.js";
import { NoteResDto } from "./dtos/response.dto.js";
import { BlockNoteValidator } from "../common/note.validator.js";

@Injectable()
export class NotesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly blocknote: BlockNoteValidator
  ) { }

  // async create(createNoteDto: CreateNoteDto): Promise<MessageResDto> {
  //   try {
  //     await this.prisma.note.create({
  //       data: createNoteDto,
  //     });
  //     return { message: "note created successfully" }
  //   } catch (error) {
  //     if (error instanceof Prisma.PrismaClientKnownRequestError) {
  //       if (error.code === "P2025") throw new ConflictException("Note already exists");
  //       if (error.code === "P2025") throw new NotFoundException("User not found");
  //     }

  //     throw error;
  //   }
  // }

  async findByRoomId(roomId: string, userId: string): Promise<NoteResDto> {
    const note = await this.prisma.note.findUnique({
      where: {
        roomId,
        room: {
          members: { some: { userId } },
        },
      },
      select: {
        id: true,
        content: true,
        updatedAt: true,
      },
    });

    if (!note) throw new NotFoundException("Note not found");

    return note;
  }

  async update(noteId: string, userId: string, updateNoteDto: UpdateNoteDto) {

    await this.blocknote.validate(updateNoteDto.content)

    try {
      const { count } = await this.prisma.note.updateMany({
        where: {
          id: noteId,
          room: { ownerId: userId },
        },
        data: updateNoteDto,
      });

      if (count === 0) throw new NotFoundException("note not found");

      return { message: "Note updated successfully" };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      )
        throw new NotFoundException("Note not found");

      throw error;
    }
  }

  async getEditNote(query: EditsPaginationDto, roomId: string, userId: string) {
    const { cursor, limit } = query;

    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      select: { ownerId: true },
    });

    if (!room) throw new NotFoundException("Room not found");
    if (room.ownerId !== userId)
      throw new ForbiddenException("Only the owner can view edit requests");

    const edits = await this.prisma.editNote.findMany({
      where: { note: { roomId } },
      take: limit + 1,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
      orderBy: { createdAt: "asc" },
    });

    const hasMore = edits.length > limit;
    if (hasMore) edits.pop();

    return {
      data: edits,
      nextCursor: hasMore ? edits[edits.length - 1].id : null,
      hasMore,
    };
  }

  async sendEditNote(
    noteId: string,
    userId: string,
    data: Prisma.InputJsonValue,
  ) {

    await this.blocknote.validate(data)

    const note = await this.prisma.note.findFirst({
      where: {
        id: noteId,
        room: {
          members: { some: { userId } },
        },
      },
      select: { id: true },
    });

    if (!note) throw new NotFoundException();

    try {
      await this.prisma.editNote.create({
        data: {
          content: data,
          ownerId: userId,
          noteId: note.id,
        },
      });
      return { message: "Note sent successfully" };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError)
        if (error.code === "P2025")
          throw new NotFoundException("the Room Note not found");

      throw error;
    }
  }

  async deleteEditNote(editId: string, userId: string) {
    const { count } = await this.prisma.editNote.deleteMany({
      where: {
        id: editId,
        note: { room: { ownerId: userId } },
      },
    });

    if (count === 0) throw new NotFoundException("the edit note not found");

    return { message: "the edit note deleted" };
  }

  // ------------ Community Notes ---------------

  async createCommunityNote(
    roomId: string,
    userId: string,
    data: CreateCommunityNoteDto,
  ) {

    await this.blocknote.validate(data.content);

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const member = await tx.members.findFirst({
            where: { roomId, userId },
            select: { id: true },
          });

          if (!member)
            throw new ForbiddenException(
              "Room not found or you are not a member",
            );

          await tx.communityNote.create({
            data: {
              title: data.title,
              description: data.description,
              content: data.content,
              owner: { connect: { id: userId } },
              room: { connect: { id: roomId } },
            },
          });

          return { message: "Note created successfully" };
        },
        { isolationLevel: "Serializable" },
      );
    } catch (err) {
      throw err;
    }
  }

  async deleteCommunityNote(
    roomId: string,
    userId: string,
    communityNoteId: string,
  ) {
    const result = await this.prisma.communityNote.deleteMany({
      where: {
        id: communityNoteId,
        roomId,
        room: {
          members: { some: { userId } },
        },
        OR: [
          { ownerId: userId, room: { members: { some: { userId } } } },
          { room: { ownerId: userId } }
        ],
      },
    });

    if (result.count === 0) {
      throw new NotFoundException("the Community note not found");
    }

    return { message: "Community Note deleted successfully" };
  }

  async findCommunityNote(
    query: SearchCommunityNoteDto,
    roomId: string,
    userId: string,
  ) {
    const trimmedQuery = query.q?.trim();
    let escapedQuery = undefined;

    if (trimmedQuery)
      escapedQuery = trimmedQuery
        .replaceAll("\\", "\\\\")
        .replaceAll("%", "\\%")
        .replaceAll("_", "\\_");


    const where: Prisma.CommunityNoteWhereInput = {
      roomId,
      ...(escapedQuery
        ? { title: { contains: escapedQuery, mode: "insensitive" } }
        : {}),
      ...(query.isMine ? { ownerId: userId } : {}),
      room: {
        members: { some: { userId } },
      },
    };

    const total = await this.prisma.communityNote.count({ where });

    let communityNote = await this.prisma.communityNote.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            fullname: true,
          },
        },
        room: {
          select: {
            ownerId: true,
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (query.page - 1) * 5,
      take: 5,
    });

    communityNote = communityNote.map((note) => ({
      ...note,
      canDelete: note.owner?.id === userId || note.room.ownerId === userId,
      canEdit: note.owner?.id === userId,
    }));

    return {
      communityNote,
      total,
    };
  }

  async updateCommunityNote(
    roomId: string,
    userId: string,
    communityNoteId: string,
    data: UpdateCommunityNoteDto,
  ) {

    if (data.content)
      await this.blocknote.validate(data.content);

    const result = await this.prisma.communityNote.updateMany({
      where: {
        id: communityNoteId,
        roomId,
        room: {
          members: { some: { userId } },
        },
        ownerId: userId,
      },
      data: data,
    });

    if (result.count === 0)
      throw new ForbiddenException('Community note not found or not editable');

    return { message: "Community Note Updated successfully" };
  }
}
