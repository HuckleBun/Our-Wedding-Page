"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { SerializedHousehold } from "@/lib/households";

type Summary = {
  households: number;
  responded: number;
  awaitingHouseholds: number;
  attending: number;
  declined: number;
  awaitingGuests: number;
};

type View = "accepted" | "declined" | "pending" | "households";

type GuestRow = {
  id: string;
  name: string;
  party: string;
  isPlusOne: boolean;
  respondedAt: string | null;
  contact: string;
  dietary: string | null;
};

function names(guests: SerializedHousehold["guests"]) {
  return guests.map((g) => `${g.firstName} ${g.lastName}`).join(", ") || "—";
}

function shortDate(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "—";
}

/**
 * RSVP overview: who accepted, who declined, and who hasn't answered yet (one row per
 * person), plus the household table for clearing a response.
 */
export function AdminRsvpTable({
  households,
  summary,
}: {
  households: SerializedHousehold[];
  summary: Summary;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<View>("accepted");
  const [search, setSearch] = useState("");

  const guestRows = useMemo(() => {
    const accepted: GuestRow[] = [];
    const declined: GuestRow[] = [];
    const pending: GuestRow[] = [];
    for (const h of households) {
      const contact = [h.phoneDisplay, h.email].filter(Boolean).join(" · ") || "—";
      for (const g of h.guests) {
        const row: GuestRow = {
          id: g.id,
          name: `${g.firstName} ${g.lastName}`,
          party: h.name,
          isPlusOne: g.isPlusOne,
          respondedAt: h.respondedAt,
          contact,
          dietary: g.dietary,
        };
        if (g.attending === true) accepted.push(row);
        else if (g.attending === false) declined.push(row);
        else if (!g.isPlusOne) pending.push(row);
      }
    }
    const byName = (a: GuestRow, b: GuestRow) =>
      a.party.localeCompare(b.party) || a.name.localeCompare(b.name);
    return {
      accepted: accepted.sort(byName),
      declined: declined.sort(byName),
      pending: pending.sort(byName),
    };
  }, [households]);

  const needle = search.trim().toLowerCase();
  const matches = (text: string) => !needle || text.toLowerCase().includes(needle);

  const visibleGuests =
    view === "households"
      ? []
      : guestRows[view].filter((r) => matches(`${r.name} ${r.party} ${r.dietary ?? ""}`));

  const visibleHouseholds = useMemo(
    () =>
      [...households]
        .filter((h) => !needle || `${h.name} ${names(h.guests)}`.toLowerCase().includes(needle))
        .sort((a, b) => {
          if (a.respondedAt && b.respondedAt) return b.respondedAt.localeCompare(a.respondedAt);
          if (a.respondedAt) return -1;
          if (b.respondedAt) return 1;
          return a.name.localeCompare(b.name);
        }),
    [households, needle]
  );

  async function resetResponse(h: SerializedHousehold) {
    if (
      !window.confirm(
        `Clear the RSVP from ${h.name}? They'll show as not responded and can respond again.`
      )
    ) {
      return;
    }
    setBusyId(h.id);
    setError("");
    try {
      const res = await fetch(`/api/admin/households/${h.id}/response`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to clear RSVP.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  }

  const tabs: Array<{ value: View; label: string; count: string }> = [
    { value: "accepted", label: "Accepted", count: String(summary.attending) },
    { value: "declined", label: "Declined", count: String(summary.declined) },
    { value: "pending", label: "No response", count: String(summary.awaitingGuests) },
    {
      value: "households",
      label: "Households responded",
      count: `${summary.responded}/${summary.households}`,
    },
  ];

  return (
    <>
      <div className="admin-stats" role="tablist" aria-label="RSVP views">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={view === t.value}
            className={`panel admin-stat admin-stat-tab${view === t.value ? " is-active" : ""}`}
            onClick={() => setView(t.value)}
          >
            <span className="admin-stat-value">{t.count}</span>
            <span className="admin-stat-label">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="panel admin-toolbar">
        <div className="field admin-search">
          <label htmlFor="rsvpSearch">Search names or parties</label>
          <input
            id="rsvpSearch"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. Smith"
          />
        </div>
      </div>

      {error ? <div className="notice notice-error">{error}</div> : null}

      {households.length === 0 ? (
        <p className="page-lead">No households yet. Add guests on the Guest list page.</p>
      ) : view === "households" ? (
        <div className="panel" style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Household</th>
                <th>Attending</th>
                <th>Declined</th>
                <th>Plus-ones</th>
                <th>Message</th>
                <th>Responded</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleHouseholds.map((h) => {
                const invited = h.guests.filter((g) => !g.isPlusOne);
                const plusOnes = h.guests.filter((g) => g.isPlusOne);
                return (
                  <tr key={h.id}>
                    <td>{h.name}</td>
                    {h.respondedAt ? (
                      <>
                        <td>{names(invited.filter((g) => g.attending))}</td>
                        <td>{names(invited.filter((g) => g.attending === false))}</td>
                        <td>
                          {plusOnes.length > 0
                            ? names(plusOnes)
                            : h.plusOnes > 0
                              ? `None (${h.plusOnes} allowed)`
                              : "—"}
                        </td>
                        <td>{h.message || "—"}</td>
                        <td className="admin-nowrap">{shortDate(h.respondedAt)}</td>
                      </>
                    ) : (
                      <>
                        <td className="admin-cell-empty">—</td>
                        <td className="admin-cell-empty">—</td>
                        <td className="admin-cell-empty">
                          {h.plusOnes > 0 ? `${h.plusOnes} allowed` : "—"}
                        </td>
                        <td className="admin-cell-empty">—</td>
                        <td>
                          <span className="status-badge status-awaiting">No response</span>
                        </td>
                      </>
                    )}
                    <td>
                      {h.respondedAt ? (
                        <button
                          type="button"
                          className="btn btn-ghost admin-remove-btn"
                          onClick={() => resetResponse(h)}
                          disabled={busyId === h.id}
                        >
                          {busyId === h.id ? "Clearing…" : "Clear RSVP"}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : visibleGuests.length === 0 ? (
        <p className="page-lead">
          {needle
            ? "No one matches that search."
            : view === "accepted"
              ? "No one has accepted yet."
              : view === "declined"
                ? "No one has declined."
                : "Everyone has responded!"}
        </p>
      ) : (
        <div className="panel" style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Party</th>
                {view === "accepted" ? <th>Dietary needs</th> : null}
                {view === "pending" ? <th>Contact</th> : <th>Responded</th>}
              </tr>
            </thead>
            <tbody>
              {visibleGuests.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.name}
                    {r.isPlusOne ? <span className="admin-tag">Guest</span> : null}
                  </td>
                  <td>{r.party}</td>
                  {view === "accepted" ? <td>{r.dietary || "—"}</td> : null}
                  {view === "pending" ? (
                    <td>{r.contact}</td>
                  ) : (
                    <td className="admin-nowrap">{shortDate(r.respondedAt)}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
