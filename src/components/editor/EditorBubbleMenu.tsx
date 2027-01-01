"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Bold, Code, FileSymlink, Italic, Link2, Strikethrough } from "lucide-react";
import { IconButton, Select } from "@/components/ui";

export function BlockSelect({ editor }: { editor: Editor | null }) {
  const block = useEditorState({
    editor,
    selector: ({ editor }) => {
      if (editor?.isActive("heading", { level: 1 })) return "h1";
      if (editor?.isActive("heading", { level: 2 })) return "h2";
      if (editor?.isActive("heading", { level: 3 })) return "h3";
      if (editor?.isActive("blockquote")) return "quote";
      if (editor?.isActive("codeBlock")) return "code";
      return "paragraph";
    },
  });

  function setBlock(value: string) {
    if (!editor) return;
    const chain = editor.chain().focus();
    switch (value) {
      case "paragraph": chain.setParagraph().run(); break;
      case "h1": chain.setHeading({ level: 1 }).run(); break;
      case "h2": chain.setHeading({ level: 2 }).run(); break;
      case "h3": chain.setHeading({ level: 3 }).run(); break;
      case "quote": chain.setBlockquote().run(); break;
      case "code": chain.setCodeBlock().run(); break;
    }
  }

  return (
    <Select aria-label="Block style" className="w-auto" disabled={!editor} value={block ?? "paragraph"} onChange={e => setBlock(e.target.value)}>
      <option value="paragraph">Text</option>
      <option value="h1">Heading 1</option>
      <option value="h2">Heading 2</option>
      <option value="h3">Heading 3</option>
      <option value="quote">Quote</option>
      <option value="code">Code block</option>
    </Select>
  );
}

export default function EditorBubbleMenu({ editor, onLink, onWikiLink }: {
  editor: Editor | null;
  onLink: () => void;
  onWikiLink: () => void;
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => editor && ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      strike: editor.isActive("strike"),
      code: editor.isActive("code"),
      link: editor.isActive("link"),
    }),
  });

  if (!editor || !state) return null;
  return (
    <BubbleMenu
      editor={editor}
      className="editor-bubble"
      updateDelay={0}
      options={{ placement: "top", offset: 8, shift: { padding: 12 } }}
      shouldShow={({ editor, state, from, to }) => {
        if (from === to || !editor.isEditable || editor.isActive("codeBlock") || editor.isActive("image")) return false;
        return state.doc.textBetween(from, to, " ").trim().length > 0;
      }}
    >
      <div role="toolbar" aria-label="Format selection" className="editor-bubble-row">
        <BlockSelect editor={editor} />
        <IconButton label="Bold" aria-pressed={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={17} /></IconButton>
        <IconButton label="Italic" aria-pressed={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={17} /></IconButton>
        <IconButton label="Strikethrough" aria-pressed={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough size={17} /></IconButton>
        <IconButton label="Inline code" aria-pressed={state.code} onClick={() => editor.chain().focus().toggleCode().run()}><Code size={17} /></IconButton>
        <IconButton label="Link" aria-pressed={state.link} onClick={onLink}><Link2 size={17} /></IconButton>
        <IconButton label="Page link" onClick={onWikiLink}><FileSymlink size={17} /></IconButton>
      </div>
    </BubbleMenu>
  );
}
