// The picture that LinkedIn, WhatsApp and others show for a link to this site.

import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getExperiences, getProfile } from "@/lib/data";
import { LOOKS } from "@/lib/looks";
import { titleParts } from "@/lib/site";

export const alt = "Nahid Hasan, Salesforce Technical Consultant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

export default async function Image() {
  const font = name => readFile(join(process.cwd(), "assets/fonts", name));
  const [head, body, profile, jobs] = await Promise.all([font("bricolage-800.ttf"), font("instrument-500.ttf"), getProfile(), getExperiences()]);
  const [role, ...more] = titleParts(profile.jobTitle);
  const look = LOOKS[profile.look] ?? LOOKS.teal;
  const steps = jobs.slice(0, 3).reverse();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "76px 80px 84px", background: look.page, color: "#f2f7f5", fontFamily: "Body" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Head", fontSize: 118, letterSpacing: "-0.035em", lineHeight: 1 }}>{profile.name}</div>
          <div style={{ marginTop: 30, fontSize: 44 }}>{role}</div>
          {more.length > 0 && <div style={{ marginTop: 10, fontSize: 32, color: look.second }}>{more.join(", ")}</div>}
        </div>
        <div style={{ display: "flex" }}>
          {steps.map((job, i) => {
            const last = i === steps.length - 1, w = 1040 / steps.length;
            return (
              <div key={job.id} style={{ display: "flex", position: "relative", width: w, height: 112, alignItems: "center" }}>
                <svg width={w} height="112" viewBox={`0 0 ${w} 112`} style={{ position: "absolute", left: 0, top: 0 }}>
                  <path d={i ? `M0 0H${w - 36}L${w - 6} 56 ${w - 36} 112H0L30 56Z` : `M14 0H${w - 36}L${w - 6} 56 ${w - 36} 112H14Q0 112 0 98V14Q0 0 14 0Z`} fill={last ? look.main : look.step} />
                </svg>
                <div style={{ display: "flex", padding: i ? "0 40px 0 52px" : "0 40px 0 28px", fontSize: 24, lineHeight: 1.2, color: last ? look.ink : "#f2f7f5" }}>{job.role}</div>
              </div>
            );
          })}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Head", data: head, weight: 800 }, { name: "Body", data: body, weight: 500 }] },
  );
}
