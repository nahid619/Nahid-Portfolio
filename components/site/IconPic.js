"use client";

import { useState } from "react";
import Pic from "./Pic";

/** An uploaded icon, or a few letters when there is none or when it does not load. So a tile is never empty. */
export default function IconPic({ src, size, letters }) {
  const [broken, setBroken] = useState("");
  return src && broken !== src ? <Pic src={src} width={size} height={size} onError={() => setBroken(src)} /> : <b aria-hidden="true">{letters}</b>;
}
