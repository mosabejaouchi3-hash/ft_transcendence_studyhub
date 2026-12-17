'use client'

import CharacterCount from '@tiptap/extension-character-count'
import { Block, filterSuggestionItems, PartialBlock, type BlockNoteEditor } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import {
  AddBlockButton,
  BasicTextStyleButton,
  CreateLinkButton,
  FormattingToolbar,
  FormattingToolbarController,
  getDefaultReactSlashMenuItems,
  SideMenu,
  SideMenuController,
  SuggestionMenuController,
  TextAlignButton,
  useCreateBlockNote,
  useEditorState,
  type DefaultReactSuggestionItem,
  type SideMenuProps,
} from "@blocknote/react";
import "@blocknote/mantine/style.css";

function CustomSideMenu(props: SideMenuProps) {
  return (
    <SideMenu {...props}>
      <AddBlockButton />
    </SideMenu>
  );
}

function getSlashMenuItems(editor: BlockNoteEditor): DefaultReactSuggestionItem[] {
  const { slash_menu } = editor.dictionary;
  const hiddenGroups = [slash_menu.image.group];
  const hiddenTitles = [slash_menu.table.title];

  const defaults = getDefaultReactSlashMenuItems(editor).filter(
    (item) => !hiddenGroups.includes(item.group ?? "") && !hiddenTitles.includes(item.title)
  );

  return [...defaults];
}

const CustomFormattingToolbar = () => (
  <FormattingToolbar >
    <BasicTextStyleButton basicTextStyle={"bold"} key={"boldStyleButton"} />
    <BasicTextStyleButton basicTextStyle={"italic"} key={"italicStyleButton"} />
    <BasicTextStyleButton
      basicTextStyle={"underline"}
      key={"underlineStyleButton"}
    />
    <BasicTextStyleButton basicTextStyle={"strike"} key={"strikeStyleButton"} />

    <TextAlignButton textAlignment={"left"} key={"textAlignLeftButton"} />
    <TextAlignButton textAlignment={"center"} key={"textAlignCenterButton"} />
    <TextAlignButton textAlignment={"right"} key={"textAlignRightButton"} />
    <CreateLinkButton key={"createLinkButton"} />
  </FormattingToolbar>
);

export default function Editor({
  initialContent,
  editable = false,
  onChange
}: {
  initialContent?: PartialBlock[],
  editable?: boolean,
  onChange?: (blocks: Block[]) => void
}) {
  const editor = useCreateBlockNote({ initialContent, _tiptapOptions: { extensions: [CharacterCount.configure({ limit: 20000 })] } });
  const { characters } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      characters: editor._tiptapEditor.storage.characterCount.characters(),
    }),
  });

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="relative z-0 flex-1 min-h-0 overflow-y-auto">
        <BlockNoteView
          editor={editor}
          editable={editable}
          theme="light"
          slashMenu={false}
          sideMenu={false}
          formattingToolbar={false}
          onChange={() => onChange?.(editor.document)}
        >
          <SuggestionMenuController
            triggerCharacter="/"
            getItems={async (query) => filterSuggestionItems(getSlashMenuItems(editor), query)}
          />
          <SideMenuController
            sideMenu={CustomSideMenu}
          />
          <FormattingToolbarController formattingToolbar={CustomFormattingToolbar} />
        </BlockNoteView>
      </div>
      {editable && <div className={`text-right ${characters < 20000 ? "text-gray-400" : "text-red-500"} text-gray-400 p-4`}>{characters} / 20000</div>}
    </div>
  );
}