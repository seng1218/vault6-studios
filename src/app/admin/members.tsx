import type { fetchMembersForAdmin } from "@/app/actions/member-actions";
import type { Loaded } from "./page";

export function Members({ members }: { members: Loaded<typeof fetchMembersForAdmin> }) {
  return (
    <section className="admin-list">
      <h2 className="display">Members</h2>
      {members.length === 0 && <p>Nobody has made an account yet.</p>}
      {members.map((m) => (
        <article key={m.id} className="admin-card">
          <h3 className="display">{m.name}</h3>
          <div className="admin-cols">
            <div>
              <p className="admin-label">Contact</p>
              <p>{m.email}</p>
              <p>{m.phone || "No phone given"}</p>
              <p>{[m.city, m.state].filter(Boolean).join(", ")}</p>
            </div>
            <div>
              <p className="admin-label">Account</p>
              <p>Joined {new Date(m.createdAt).toLocaleDateString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium" })}</p>
              <p>{m.orders.length} paid {m.orders.length === 1 ? "order" : "orders"}, RM {m.orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</p>
              <p>{m.isPublicProfile ? "Shown on the public members page" : "Private profile"}</p>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
