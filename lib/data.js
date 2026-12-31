// What the public pages show. Only this file reads the database for visitors.
//
// The pages are saved for a day and made again after every change in Admin (see lib/refresh.js).
// An error is thrown on purpose and never turned into an empty list: then Next.js keeps showing the last good
// page. With an empty list it would save an empty portfolio.

import "server-only";
import { cache } from "react";
import { getDb } from "./mongodb";
import { COLLECTIONS, PROFILE, clean } from "./fields";

async function read(name) {
  const { db: collection, sort, fields } = COLLECTIONS[name];
  const rows = await (await getDb()).collection(collection).find({}).sort(sort).toArray();
  return rows.map(row => ({ id: String(row._id), ...clean(row, fields) }));
}

export const getProfile = cache(async () => {
  const row = await (await getDb()).collection("profile").findOne({});
  const profile = clean(row, PROFILE);
  return { ...profile, name: profile.name || "Nahid Hasan", jobTitle: profile.jobTitle || "Salesforce Technical Consultant", location: profile.location || "Rajshahi, Bangladesh" };
});
export const getExperiences = cache(() => read("experiences"));
export const getProjects = cache(() => read("projects"));
export const getSkills = cache(() => read("skills"));
export const getCertifications = cache(() => read("certifications"));
export const getQualifications = cache(() => read("qualifications"));
export const getCategories = cache(async section => (await read("categories")).filter(c => c.section === section));
export const getLinks = cache(async place => (await read("social-links")).filter(l => l.url && (!place || l.showIn.includes(place))));
