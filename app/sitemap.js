import { SITE } from "@/lib/site";

export default function sitemap() {
  return ["", "/projects", "/experiences", "/certifications"].map(path => ({ url: SITE + path, changeFrequency: "monthly", priority: path ? 0.7 : 1 }));
}
