"use client";

import { useState } from "react";
import Link from "next/link";
import Dialog from "./Dialog";
import Icon from "./Icons";
import Pic from "./Pic";
import Tags from "./Tags";

function Picture({ cert, sizes, alt = "" }) {
  return <span className="cert-pic">{cert.imageUrl ? <Pic src={cert.imageUrl} alt={alt} fill sizes={sizes} /> : <span className="cert-none" aria-hidden="true">{cert.issuer || cert.title}</span>}</span>;
}

const about = c => [c.issuer, c.date && `issued ${c.date}`].filter(Boolean).join(", ");

export function CertCard({ cert, onOpen }) {
  return (
    <button type="button" className="cert" onClick={onOpen} aria-haspopup="dialog">
      <Picture cert={cert} sizes="(max-width: 600px) 40vw, 260px" />
      <span><b>{cert.title}</b><small>{about(cert)}</small></span>
    </button>
  );
}

export default function Certs({ certs, preview = false }) {
  const [picked, setPicked] = useState(null);
  const lead = certs.find(c => c.featured) ?? certs[0];
  const rest = certs.filter(c => c !== lead);
  const shown = preview ? rest.slice(0, 3) : rest;
  if (!lead) return <p className="nothing">No certifications here yet.</p>;

  return (
    <>
      <article className="cert-lead card">
        <button type="button" onClick={() => setPicked(lead)} aria-label={`Open the certificate ${lead.title}`}><Picture cert={lead} sizes="(max-width: 800px) 100vw, 460px" /></button>
        <div>
          <h3>{lead.title}</h3>
          <p className="faint">{about(lead)}</p>
          {lead.credentialId && <p className="faint">Credential ID <b>{lead.credentialId}</b></p>}
          <Tags items={lead.skills} />
          <div className="row">
            <button type="button" className="btn" onClick={() => setPicked(lead)}>View certificate</button>
            {lead.credentialUrl && <a href={lead.credentialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-main">Verify<Icon name="out" size={16} /></a>}
          </div>
        </div>
      </article>
      {shown.length > 0 && (
        <ul className="certs">
          {shown.map(c => (
            <li key={c.id}>
              <CertCard cert={c} onOpen={() => setPicked(c)} />
            </li>
          ))}
        </ul>
      )}
      {preview && rest.length > shown.length && <p className="see-all"><Link href="/certifications" className="btn">See all {certs.length} certifications</Link></p>}
      <Dialog
        open={!!picked} onClose={() => setPicked(null)} label={picked?.title}
        footer={picked && <>
          {picked.credentialUrl && <a href={picked.credentialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-main">Verify<Icon name="out" size={16} /></a>}
          {picked.imageUrl && <a href={picked.imageUrl} target="_blank" rel="noopener noreferrer" className="btn">Full size<Icon name="out" size={16} /></a>}
        </>}
      >
        {picked && (
          <div className="details cert-details">
            <div className="details-side"><Picture cert={picked} sizes="(max-width: 900px) 100vw, 760px" alt={`Certificate: ${picked.title}`} /></div>
            <div className="details-text">
              <h2>{picked.title}</h2>
              <p className="faint">{about(picked)}</p>
              {picked.credentialId && <p className="faint">Credential ID <b>{picked.credentialId}</b></p>}
              <Tags items={picked.skills} />
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
