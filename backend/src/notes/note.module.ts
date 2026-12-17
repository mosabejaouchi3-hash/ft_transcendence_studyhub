import { Module } from "@nestjs/common";
import { NotesController } from "./note.controller.js";
import { NotesService } from "./note.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { BlockNoteValidator } from "../common/note.validator.js";

@Module({
  controllers: [NotesController],
  providers: [NotesService, BlockNoteValidator],
  imports: [PrismaModule]
})

export class NoteModule { }