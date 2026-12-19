"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useAuth } from "@/features/auth/AuthProvider";
import { getPatients, PAGE_SIZE } from "@/services/patients";
import type { Patient } from "@/types/patient";

export function PatientList() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ items: Patient[]; total: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPatients({ search, gender, page })
      .then((data) => {
        if (!active) return;
        setError("");
        setResult(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Couldn’t load patients.");
      });
    return () => {
      active = false;
    };
  }, [search, gender, page]);

  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Search name or phone"
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          label="Gender"
          value={gender}
          onChange={(e) => {
            setGender(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
        {user?.role !== "doctor" && (
          <Link
            href="/patients/new"
            className="ml-auto rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white"
          >
            Register patient
          </Link>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {!result && !error ? (
        <p className="text-muted">Loading patients…</p>
      ) : result && result.items.length === 0 ? (
        <p className="text-muted">No patients match. Try a different search.</p>
      ) : (
        result && (
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Gender</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((p) => (
                  <tr key={p.id} className="border-b border-line last:border-0">
                    <td className="p-3 font-bold">
                      <Link href={`/patients/${p.id}`} className="text-brand underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3">{p.phone}</td>
                    <td className="p-3 capitalize">{p.gender}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <div className="flex items-center gap-3 text-sm">
        <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <span>
          Page {page} of {pages}
        </span>
        <Button variant="secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}