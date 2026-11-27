"use client";

import { useState } from "react";

/** Hidden anti-spam fields: a honeypot input and the render timestamp. */
export function Honeypot() {
  const [renderedAt] = useState(() => Date.now());
  return (
    <>
      <input type="hidden" name="rendered_at" value={renderedAt} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Société
          <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}
