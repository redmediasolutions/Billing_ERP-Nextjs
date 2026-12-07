"use client";

import { FormEvent, useState } from "react";
import {
    BriefcaseBusiness,
    Loader2,
    Mail,
    UserRound,
    type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { nativeSelectClass } from "@/lib/form-styles";

import type { Employee, EmployeeInput } from "../types";

import { useDepartments } from "../hooks/use-employees";

const emptyEmployee: EmployeeInput = {
    full_name: "",
    email: "",
    phone: "",
    gender: "",
    nationality: "Indian",
    empId: "",
    onboarding_date: "",
    department: 0,
};

export function EmployeeFormModal({
    employee,
    onClose,
    onSave,
}: {
    employee: Employee | null;
    onClose: () => void;
    onSave: (input: EmployeeInput) => Promise<void>;
}) {
    const [form, setForm] = useState<EmployeeInput>(
        employee
            ? {
                full_name: employee.full_name || "",
                email: employee.email || "",
                phone: employee.phone || "",
                gender: employee.gender || "",
                nationality: employee.nationality || "",
                empId: employee.empId || "",
                onboarding_date: employee.onboarding_date
                    ? employee.onboarding_date.slice(0, 10)
                    : "",
                department: Number(employee.department || 0),
            }
            : emptyEmployee
    );

    const { data: departments = [], isLoading: loadingDepartments } =
        useDepartments();

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    function setValue<K extends keyof EmployeeInput>(
        key: K,
        value: EmployeeInput[K]
    ) {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!form.full_name.trim()) {
            setError("Employee name is required.");
            return;
        }

        if (!form.empId.trim()) {
            setError("Employee ID is required.");
            return;
        }

        if (!form.department || form.department < 1) {
            setError("Enter a valid Department ID.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await onSave({
                ...form,
                full_name: form.full_name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                gender: form.gender.trim(),
                nationality: form.nationality.trim(),
                empId: form.empId.trim(),
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save employee."
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="gap-0 p-0 sm:max-w-2xl">
                <DialogHeader className="border-b border-border px-5 pt-5 pb-4 pr-12">
                    <DialogTitle className="text-lg">
                        {employee ? "Edit Employee" : "Add New Employee"}
                    </DialogTitle>
                    <DialogDescription>
                        Staff details used for payroll, bookings and assignments.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
                    <div className="space-y-6 px-5 py-5">
                        <Section icon={UserRound} title="Basic details">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Full Name *">
                                    <Input
                                        autoFocus
                                        value={form.full_name}
                                        onChange={(event) =>
                                            setValue("full_name", event.target.value)
                                        }
                                        placeholder="e.g. Rahul Sharma"
                                    />
                                </Field>

                                <Field label="Employee ID *">
                                    <Input
                                        value={form.empId}
                                        onChange={(event) =>
                                            setValue("empId", event.target.value)
                                        }
                                        placeholder="e.g. EMP-001"
                                    />
                                </Field>

                                <Field label="Gender">
                                    <select
                                        value={form.gender}
                                        onChange={(event) =>
                                            setValue("gender", event.target.value)
                                        }
                                        className={nativeSelectClass}
                                    >
                                        <option value="">Select gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </Field>

                                <Field label="Nationality">
                                    <Input
                                        value={form.nationality}
                                        onChange={(event) =>
                                            setValue("nationality", event.target.value)
                                        }
                                        placeholder="e.g. Indian"
                                    />
                                </Field>
                            </div>
                        </Section>

                        <Section icon={Mail} title="Contact">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Email Address">
                                    <Input
                                        type="email"
                                        value={form.email}
                                        onChange={(event) =>
                                            setValue("email", event.target.value)
                                        }
                                        placeholder="employee@company.com"
                                    />
                                </Field>

                                <Field label="Phone Number">
                                    <Input
                                        type="tel"
                                        inputMode="tel"
                                        value={form.phone}
                                        onChange={(event) =>
                                            setValue("phone", event.target.value)
                                        }
                                        placeholder="e.g. 9876543210"
                                    />
                                </Field>
                            </div>
                        </Section>

                        <Section icon={BriefcaseBusiness} title="Job">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Department *">
                                    <select
                                        value={form.department || ""}
                                        onChange={(event) =>
                                            setValue("department", Number(event.target.value))
                                        }
                                        className={nativeSelectClass}
                                    >
                                        <option value="">
                                            {loadingDepartments
                                                ? "Loading departments..."
                                                : "Select a department"}
                                        </option>

                                        {departments.map((department) => (
                                            <option key={department.id} value={department.id}>
                                                {department.department}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Onboarding Date">
                                    <Input
                                        type="date"
                                        value={form.onboarding_date}
                                        onChange={(event) =>
                                            setValue(
                                                "onboarding_date",
                                                event.target.value
                                            )
                                        }
                                    />
                                </Field>
                            </div>
                        </Section>

                        {error && (
                            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-border bg-popover px-5 py-3 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>

                        <Button type="submit" disabled={saving}>
                            {saving && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}

                            {employee ? "Save Changes" : "Add Employee"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function Section({
    icon: Icon,
    title,
    children,
}: {
    icon: LucideIcon;
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
                {title}
            </h3>
            {children}
        </section>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="min-w-0 space-y-1.5">
            <Label className="text-sm font-medium">{label}</Label>
            {children}
        </div>
    );
}