"use client";

import { useEffect, useRef, useState } from "react";

type RichTextCommand = "bold" | "italic" | "underline" | "insertUnorderedList" | "insertOrderedList";

export function useRichTextEditor(initialValue: string) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState(() => initialValue);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== initialValue) {
      editorRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  const handleInput = () => {
    setValue(editorRef.current?.innerHTML ?? "");
  };

  const applyCommand = (command: RichTextCommand) => {
    editorRef.current?.focus();
    document.execCommand(command);
    setValue(editorRef.current?.innerHTML ?? "");
  };

  const reset = () => {
    setValue("");

    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  };

  return {
    applyCommand,
    editorRef,
    handleInput,
    reset,
    value,
  } as const;
}