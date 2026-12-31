import { getLinks, getProfile } from "@/lib/data";
import { LOOKS } from "@/lib/looks";
import Header from "./Header";
import Footer from "./Footer";
import Smooth from "./Smooth";

/** Header and footer around every public page. */
export default async function Page({ children }) {
  const [profile, top, bottom] = await Promise.all([getProfile(), getLinks("navbar"), getLinks("footer")]);
  const look = LOOKS[profile.look] ? profile.look : "teal";
  return (
    <div className={`look-${look}`}>
      <meta name="theme-color" content={LOOKS[look].page} />
      <a href="#main" className="skip">Skip to the content</a>
      <Header links={top} name={profile.name} />
      <main id="main">{children}</main>
      <Footer profile={profile} links={bottom} />
      <Smooth />
    </div>
  );
}
