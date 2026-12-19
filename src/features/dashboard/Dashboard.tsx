"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleCheck, Clock, UserX, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuth } from "@/features/auth/AuthProvider";
import { toDateString, weekDays } from "@/lib/dates";
import { getAppointments } from "@/services/appointments";
import { getPatients } from "@/services/patients";
import type { Appointment } from "@/types/appointment";
import { StatCard } from "./StatCard";
import { WeekChart } from "./WeekChart";

export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<{ week: Appointment[]; patients: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const days = weekDays(toDateString(new Date()));

    Promise.all([
      getAppointments(days[0], days[6]),
      getPatients({ search: "", gender: "", page: 1 }),
    ])
      .then(([week, patients]) => {
        if (active) setData({ week, patients: patients.total });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Couldn’t load the dashboard.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (!user) return <p className="text-muted">Loading…</p>;

  if (error) {
    return (
      <p role="alert" className="text-danger">
        {error}
      </p>
    );
  }

  if (!data) return <p className="text-muted">Loading dashboard…</p>;

  const today = toDateString(new Date());
  const week = user.role === "doctor" ? data.week.filter((a) => a.doctorId === user.id) : data.week;
  const todays = week.filter((a) => a.date === today);
  const count = (status: Appointment["status"]) => todays.filter((a) => a.status === status).length;

  const visits = { label: "Visits today", value: todays.length, icon: CalendarDays };
  const waiting = { label: "Waiting", value: count("checked-in"), icon: Clock };
  const patients = { label: "Total patients", value: data.patients, icon: Users };

  const cards = {
    receptionist: [visits, waiting, patients],
    doctor: [visits, waiting, { label: "Completed", value: count("completed"), icon: CircleCheck }],
    admin: [visits, patients, { label: "No-shows today", value: count("no-show"), icon: UserX }],
  }[user.role];

  const chart = weekDays(today).map((day) => ({
    label: new Date(`${day}T12:00:00`).toLocaleDateString("en", { weekday: "short" }),
    count: week.filter((a) => a.date === day && a.status !== "cancelled").length,
  }));

  return (
    <>
      <PageHeader title={`Welcome, ${user.name}`} description="Today at the clinic." />

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="mb-3 font-bold">Today’s schedule</h2>
          {todays.length === 0 && <p className="text-muted">No visits today.</p>}
          <ul className="divide-y divide-line">
            {todays.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <strong>{a.time}</strong> {a.patientName}
                </span>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        </section>
        {user.role === "admin" && <WeekChart data={chart} />}
      </div>
    </>
  );
}