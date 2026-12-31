import { monthText } from "./experience";

/** Dates become words on the server, so every visitor sees the same month in every time zone. */
export const withDates = items => items.map(i => ({ ...i, date: monthText(i.publishedDate || i.issueDate) }));
