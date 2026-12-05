import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { adminDeleteStudent, adminSaveOrder, adminSaveStudent, describeError } from "@/lib/admin-data";
import { mediaUrl } from "@/lib/media";
import type { Student } from "@/lib/students";
import boy from "@/assets/student-boy.png";
import girl from "@/assets/student-girl.png";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StudentForm } from "./StudentForm";
import { btnDanger, btnGhost, btnPrimary } from "./ui";

export function StudentsManager({ students }: { students: Student[] | null }) {
  const [editing, setEditing] = useState<Student | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Student | null>(null);
  const [busy, setBusy] = useState(false);
  const editingStudent = editing && editing !== "new" ? editing : null;

  if (!students) return <p className="text-muted-foreground">Loading students…</p>;

  async function reorder(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (!students || j < 0 || j >= students.length) return;
    const ids = students.map((s) => s.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try {
      await adminSaveOrder(ids);
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  async function toggleHidden(s: Student) {
    try {
      await adminSaveStudent(s.id, { hidden: !s.hidden });
      toast.success(s.hidden ? "Shown on the tree" : "Hidden from the tree");
    } catch (e) {
      toast.error(describeError(e));
    }
  }

  async function remove(s: Student) {
    setBusy(true);
    try {
      await adminDeleteStudent(s.id);
      toast.success(`${s.name} removed`);
      setConfirmDelete(null);
    } catch (e) {
      toast.error(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {students.length} student{students.length === 1 ? "" : "s"}. The order here is the default order on the tree.
        </p>
        <button type="button" className={btnPrimary} onClick={() => setEditing("new")}>
          + Add student
        </button>
      </div>

      <ul className="space-y-3">
        {students.map((s, i) => (
          <li key={s.id} className={`glass-card flex flex-wrap items-center gap-3 p-3 sm:p-4 ${s.hidden ? "opacity-60" : ""}`}>
            <img
              src={mediaUrl(s.photo_url) ?? (i % 2 === 0 ? boy : girl)}
              alt=""
              className="h-14 w-14 shrink-0 rounded-full border-2 border-primary object-cover object-top"
              onError={(e) => {
                const fb = i % 2 === 0 ? boy : girl;
                if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
              }}
            />
            <div className="min-w-0 flex-1 basis-40">
              <p className="truncate font-semibold">
                {s.name} {s.hidden && <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px] uppercase">hidden</span>}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {s.standard} · {s.school_name}
              </p>
              <p className="text-xs">
                Fee:{" "}
                <span className={s.monthly_fee_status === "paid" ? "text-success" : "text-primary"}>
                  {s.monthly_fee_status === "paid" ? "paid" : s.monthly_fee_status === "pending" ? "not paid" : "verifying"}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => void reorder(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className={btnGhost} onClick={() => void reorder(i, 1)} disabled={i === students.length - 1} aria-label="Move down">↓</button>
              <button type="button" className={btnGhost} onClick={() => setEditing(s)}>Edit</button>
              <button type="button" className={btnGhost} onClick={() => void toggleHidden(s)}>{s.hidden ? "Show" : "Hide"}</button>
              <Link to="/student/$id" params={{ id: s.id }} target="_blank" className={btnGhost}>View</Link>
              <button type="button" className={btnDanger} onClick={() => setConfirmDelete(s)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-gold-glow">
              {editingStudent ? `Edit ${editingStudent.name}` : "Add a student"}
            </DialogTitle>
            <DialogDescription>Changes appear on the website straight away.</DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <StudentForm
              key={editingStudent?.id ?? "new"}
              student={editingStudent}
              existing={students}
              onDone={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete !== null} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {confirmDelete?.name}?</DialogTitle>
            <DialogDescription>
              This removes the profile from the website for good. To keep the profile but take it off the tree, use “Hide” instead.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <button type="button" className={btnGhost} onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button type="button" className={btnDanger} disabled={busy} onClick={() => confirmDelete && void remove(confirmDelete)}>
              {busy ? "Deleting…" : "Yes, delete"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
