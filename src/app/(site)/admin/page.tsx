import { redirect } from "next/navigation";

/** /admin goes straight to the RSVP overview. */
export default function AdminIndexPage() {
  redirect("/admin/rsvps");
}
