"use client";

import { useRef, useState } from "react";

export default function RichTextEditor({ label, initial, onChange }: {
  label: string;
  initial: string;
  onChange: (html: string) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const [initialHtml] = useState(initial);

  return (
    <div className="space-y-1">
      <p className="font-medium">{label}</p>
      <div className="flex flex-wrap gap-1 rounded-t border bg-neutral-100 p-1">
        {[
          ["bold", "Bold"], ["italic", "Italic"], ["underline", "Underline"],
          ["insertUnorderedList", "Bulleted list"], ["insertOrderedList", "Numbered list"],
        ].map(([command, text]) => <button type="button" key={command}
          className="rounded border bg-white px-2 py-1 text-sm"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            editor.current?.focus();
            document.execCommand(command);
            if (editor.current) onChange(editor.current.innerHTML);
          }}>{text}</button>)}
      </div>
      <div ref={editor} contentEditable suppressContentEditableWarning role="textbox" aria-label={label} aria-multiline="true"
        className="min-h-28 rounded-b border px-3 py-2 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5"
        dangerouslySetInnerHTML={{ __html: initialHtml }}
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
          onChange(event.currentTarget.innerHTML);
        }}
        onDrop={(event) => event.preventDefault()} />
    </div>
  );
}
