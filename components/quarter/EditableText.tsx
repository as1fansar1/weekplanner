"use client";

import { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  multiline?: boolean;
  allowEmpty?: boolean;
}

export function EditableText({
  value,
  onSave,
  placeholder = "Click to edit",
  className,
  inputClassName,
  multiline = false,
  allowEmpty = false,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  function commit() {
    const trimmed = draft.trim();
    if (!allowEmpty && trimmed === "") {
      setDraft(value);
    } else {
      onSave(trimmed || value);
    }
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !multiline) {
      e.preventDefault();
      commit();
    }
    if (e.key === "Escape") {
      setDraft(value);
      setEditing(false);
    }
  }

  if (editing) {
    const sharedProps = {
      ref: inputRef as React.RefObject<HTMLInputElement>,
      value: draft,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setDraft(e.target.value),
      onBlur: commit,
      onKeyDown: handleKeyDown,
      className: cn(
        "w-full bg-transparent outline-none border-b border-gray-300 focus:border-gray-600",
        inputClassName
      ),
    };

    return multiline ? (
      <textarea {...(sharedProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} rows={2} />
    ) : (
      <input {...(sharedProps as React.InputHTMLAttributes<HTMLInputElement>)} type="text" />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className={cn(
        "cursor-text select-none",
        !value && "text-gray-400 italic",
        className
      )}
    >
      {value || placeholder}
    </span>
  );
}
