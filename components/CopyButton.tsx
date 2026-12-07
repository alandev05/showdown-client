"use client";

import { useState } from "react";
import { SECONDARY_BUTTON } from "@/lib/styles";

interface CopyButtonProps {
  text: string;
}


function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleClick() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={SECONDARY_BUTTON}
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export default CopyButton;
