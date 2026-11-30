import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";
import RechnungClient from "./RechnungClient";

export const metadata = {
  title: "Rechnungsgenerator | Mikrobi-Musik Admin",
  robots: { index: false, follow: false },
};

export default async function AdminRechnungPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  const session = token ? await verifyAdminToken(token) : null;
  if (!session) {
    redirect("/admin/login");
  }

  return <RechnungClient />;
}