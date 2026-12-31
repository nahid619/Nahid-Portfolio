import Admin from "@/components/admin/Admin";
import { getProfile } from "@/lib/data";
import { LOOKS } from "@/lib/looks";

export default async function Dashboard() {
  // The Admin panel wears the colours of the site. Without the database it still opens and says what is wrong.
  const look = await getProfile().then(p => p.look, () => "");
  return <Admin look={LOOKS[look] ? look : "teal"} />;
}
