"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icons";

/**
 * A window above the page. It closes with ✕, the Close button or Esc, and never with a click beside it.
 * The browser's own <dialog> keeps the keyboard inside and gives the focus back at the end.
 */
export default function Dialog({ open, onClose, label, children, footer }) {
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current;
    if (open && !box.open) box.showModal();
    if (!open && box.open) box.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" data-lenis-prevent aria-label={label} onClose={onClose}>
      {open && (
        <div className="dialog-in">
          <button type="button" className="icon-btn dialog-x" onClick={() => ref.current.close()} aria-label="Close">
            <Icon name="close" />
          </button>
          <div className="dialog-body">{children}</div>
          <div className="dialog-foot">
            {footer}
            <button type="button" className="btn btn-quiet" onClick={() => ref.current.close()}>Close</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
