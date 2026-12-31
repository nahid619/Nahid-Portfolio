import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { Refuse } from "./auth";

const HOME = "nahid-portfolio";
const FOLDERS = { profile: "profile", cv: "cv", projects: "projects", skills: "skills", certifications: "certifications", "social-links": "social-icons", experiences: "companies" };
export const MOST = 10 * 1024 * 1024; // the free plan of Cloudinary takes images up to 10 MB

function cloud() {
  const { CLOUDINARY_CLOUD_NAME: cloud_name, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: api_secret } = process.env;
  if (!cloud_name || !api_key || !api_secret) throw new Refuse("Cloudinary is not set up. Add its three settings in Vercel and redeploy.", 503);
  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  return cloudinary;
}

/** The first bytes say what a file really is. Its name can say anything. */
function kindOf(bytes) {
  const start = Buffer.from(bytes.subarray(0, 512)).toString("latin1");
  if (start.startsWith("%PDF-")) return "pdf";
  if (start.startsWith("\x89PNG") || start.startsWith("\xff\xd8\xff") || start.startsWith("GIF8") || (start.startsWith("RIFF") && start.slice(8, 12) === "WEBP") || /^....ftypavi[fs]/s.test(start)) return "image";
  if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)?(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(start.replace(/^\xef\xbb\xbf/, ""))) return "svg";
  return "";
}

function rules(place, svg = false) {
  if (!FOLDERS[place]) throw new Refuse("Unknown place for this file.");
  const folder = `${HOME}/${FOLDERS[place]}`;
  // A PDF is stored as an "image". The type "raw" answers 401 on the free plan.
  if (place === "cv") return { folder, public_id: `cv_nahid_${Date.now()}`, format: "pdf" };
  return svg ? { folder } : { folder, transformation: [{ quality: "auto" }] };
}

export async function upload(file, place) {
  if (!file || typeof file === "string") throw new Refuse("Choose a file first.");
  if (file.size > MOST) throw new Refuse("This file is larger than 10 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = kindOf(bytes);
  if (place === "cv" ? kind !== "pdf" : !["image", "svg"].includes(kind)) throw new Refuse(place === "cv" ? "The CV must be a PDF file." : "Use a PNG, JPG, WebP, GIF, AVIF or SVG picture.");
  const options = { ...rules(place, kind === "svg"), resource_type: "image", type: "upload", access_mode: "public" };
  const api = cloud();
  const done = await new Promise((resolve, reject) => api.uploader.upload_stream(options, (error, result) => (error ? reject(error) : resolve(result))).end(bytes)).catch(error => {
    console.error("[upload]", error);
    throw new Refuse(`Cloudinary did not take the file: ${error?.message || "no answer"}`, 502);
  });
  return { url: done.secure_url, publicId: done.public_id };
}

/** Vercel does not take files above 4.5 MB. Those go straight to Cloudinary, with this signed permission. */
export function permission(place, name) {
  const { transformation, ...rule } = rules(place, /\.svg$/i.test(name || ""));
  // The SDK writes the setting as text by itself, but here it has to be text already
  const sent = { ...rule, ...(transformation && { transformation: "q_auto" }), timestamp: Math.floor(Date.now() / 1000) };
  const api = cloud();
  const { cloud_name, api_key, api_secret, upload_prefix } = api.config();
  return { address: `${upload_prefix || "https://api.cloudinary.com"}/v1_1/${cloud_name}/image/upload`, fields: { ...sent, api_key, signature: api.utils.api_sign_request(sent, api_secret) } };
}

/** Which file is behind this address? Older entries did not store the id. */
export function fileId(address, id = "") {
  if (id) return id;
  const m = /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(nahid-portfolio\/.+?)(?:\.\w+)?(?:\?.*)?$/.exec(address || "");
  return m ? decodeURIComponent(m[1]) : "";
}

export async function destroy(id) {
  if (!id.startsWith(`${HOME}/`)) return; // never touch a file that this site did not upload
  await cloud().uploader.destroy(id, { resource_type: "image", type: "upload" });
}

/** The address for the CV download. Signed, because some accounts block plain PDF addresses. */
export function signedPdf(profile) {
  const id = fileId(profile.cvFileUrl, profile.cvPublicId);
  return id ? cloud().url(id, { resource_type: "image", type: "upload", sign_url: true, format: "pdf", secure: true }) : profile.cvFileUrl;
}
