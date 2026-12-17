import { BadRequestException, Injectable } from "@nestjs/common";
import { ServerBlockNoteEditor } from "@blocknote/server-util";
import { getDocument } from "@blocknote/server-util/dom";

const serverEditor = ServerBlockNoteEditor.create({}, getDocument());

@Injectable()
export class BlockNoteValidator {
  async validate(content: unknown): Promise<void> {
    try {
      await serverEditor.blocksToFullHTML(content as any);
    } catch {
      throw new BadRequestException("content is not valid BlockNote content");
    }
  }
}