"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { toDateString } from "@/lib/dates";
import { createAppointment, getDoctors, getTakenTimes } from "@/services/appointments";
import { getPatients } from "@/services/patients";
import type { Patient } from "@/types/patient";

// 09:00 to 16:30, every 30 minutes
const SLOTS = Array.from({ length: 16 }, (_, i) =>
  `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);

export function BookingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [doctors, setDoctors] = useState<{ id: string; name: string }[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(() => toDateString(new Date()));
  const [time, setTime] = useState("");
  const [taken, setTaken] = useState<string[] | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Load the doctor list once, and select the first doctor by default
  useEffect(() => {
    getDoctors()
      .then((list) => {
        setDoctors(list);
        setDoctorId((current) => current || list[0]?.id || "");
      })
      .catch(() => setLoadError("Couldn’t load the doctors. Refresh the page."));
  }, []);

  // Search patients whenever the search text changes
  useEffect(() => {
    let active = true;
    getPatients({ search, gender: "", page: 1 })
      .then((result) => {
        if (active) setPatients(result.items);
      })
      .catch(() => {
        if (active) setLoadError("Couldn’t load patients. Refresh the page.");
      });
    return () => {
      active = false;
    };
  }, [search]);

  // Find the taken times for this doctor, patient and date
  useEffect(() => {
    if (!patient || !doctorId) return;
    let active = true;
    getTakenTimes(date, doctorId, patient.id)
      .then((times) => {
        if (active) setTaken(times);
      })
      .catch(() => {
        if (active) setLoadError("Couldn’t check available times. Try again.");
      });
    return () => {
      active = false;
    };
  }, [date, doctorId, patient]);

  function resetTime() {
    setTime("");
    setTaken(null);
  }

  async function confirm() {
    if (!patient) return;
    if (!reason.trim()) return setError("Enter a reason for the visit.");

    setError("");
    setIsSaving(true);
    try {
      await createAppointment({
        patientId: patient.id,
        patientName: patient.name,
        doctorId,
        date,
        time,
        reason: reason.trim(),
      });
      router.push("/appointments");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed. Try again.");
      setIsSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      <p className="font-bold">Step {step} of 3</p>

      {loadError && (
        <p role="alert" className="text-sm text-danger">
          {loadError}
        </p>
      )}

      {step === 1 && (
        <>
          <Input
            label="Find patient"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {patients.map((p) => (
            <Button
              key={p.id}
              variant="secondary"
              className="w-full"
              onClick={() => {
                setPatient(p);
                resetTime();
                setStep(2);
              }}
            >
              {p.name}
            </Button>
          ))}
          {patients.length === 0 && <p className="text-muted">No patients found.</p>}
        </>
      )}

      {step === 2 && (
        <>
          <Select
            label="Doctor"
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              resetTime();
            }}
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Input
            label="Date"
            type="date"
            min={toDateString(new Date())}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              resetTime();
            }}
          />
          <div className="grid grid-cols-4 gap-2">
            {SLOTS.map((slot) => (
              <Button
                key={slot}
                variant={time === slot ? "primary" : "secondary"}
                aria-pressed={time === slot}
                disabled={
                  !date ||
                  !doctorId ||
                  !taken ||
                  taken.includes(slot) ||
                  new Date(`${date}T${slot}`) < new Date()
                }
                onClick={() => setTime(slot)}
              >
                {slot}
              </Button>
            ))}
          </div>
          <Button variant="secondary" onClick={() => setStep(1)}>
            Back
          </Button>{" "}
          <Button disabled={!time} onClick={() => setStep(3)}>
            Continue
          </Button>
        </>
      )}

      {step === 3 && patient && (
        <>
          <p>
            {patient.name}, {date} at {time}
          </p>
          <Input
            label="Reason for visit"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={error}
          />
          <Button variant="secondary" onClick={() => setStep(2)}>
            Back
          </Button>{" "}
          <Button isLoading={isSaving} onClick={confirm}>
            Confirm booking
          </Button>
        </>
      )}
    </div>
  );
}