"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { AppointmentStatus } from "@/components/ui/StatusBadge";
import { useAuth } from "@/features/auth/AuthProvider";
import { addDays, toDateString, weekDays } from "@/lib/dates";
import { getAppointments, updateStatus } from "@/services/appointments";
import type { Appointment } from "@/types/appointment";
import { AppointmentCard } from "./AppointmentCard";

export function AppointmentCalendar() {
  const { user } = useAuth();
  const [date, setDate] = useState(() => toDateString(new Date()));
  const [view, setView] = useState<"day" | "week">("day");
  const [items, setItems] = useState<Appointment[]>([]);
  const [version, setVersion] = useState(0); // change it to reload
  const [error, setError] = useState("");

  const days = view === "day" ? [date] : weekDays(date);
  const from = days[0];
  const to = days[days.length - 1];
  const step = view === "day" ? 1 : 7;

  useEffect(() => {
    let active = true;
    getAppointments(from, to)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) setError("Couldn’t load appointments. Refresh the page.");
      });
    return () => {
      active = false;
    };
  }, [from, to, version]);

  if (!user) return null;

  // The server already limits doctors to their own visits; this is a second check
  const visible = user.role === "doctor" ? items.filter((a) => a.doctorId === user.id) : items;

  async function changeStatus(id: string, status: AppointmentStatus) {
    setError("");
    try {
      await updateStatus(id, status);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t update the appointment.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => setDate(addDays(date, -step))}>
          Previous
        </Button>
        <input
          type="date"
          aria-label="Date"
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          className="rounded-lg border border-line bg-surface p-2"
        />
        <Button variant="secondary" onClick={() => setDate(addDays(date, step))}>
          Next
        </Button>
        <Button variant="secondary" onClick={() => setView(view === "day" ? "week" : "day")}>
          Show {view === "day" ? "week" : "day"}
        </Button>
        {user.role !== "doctor" && (
          <Link
            href="/appointments/new"
            className="ml-auto rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white"
          >
            Book appointment
          </Link>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <div className={view === "week" ? "grid gap-3 xl:grid-cols-7" : "max-w-xl"}>
        {days.map((day) => {
          const list = visible.filter((a) => a.date === day);
          return (
            <section key={day} className="space-y-2">
              <h2 className="font-bold">{new Date(`${day}T12:00:00`).toDateString()}</h2>
              {list.length === 0 && <p className="text-sm text-muted">No appointments.</p>}
              <ul className="space-y-2">
                {list.map((a) => (
                  <AppointmentCard
                    key={a.id}
                    appointment={a}
                    role={user.role}
                    onChange={changeStatus}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}