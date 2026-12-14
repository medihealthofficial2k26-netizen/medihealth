"use client";

import { useState } from "react";
import { Plus, Users, X } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  DataCard,
  DataCardHeader,
  FilterTabs,
  Input,
  PageHeader,
  Pagination,
  SearchToolbar,
  StatusBadge,
  TableRowSkeleton,
} from "@/components/common";
import { useCreateUser, usePlatformUsers, useUpdateUser } from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import type { PlatformUser } from "@/types";

const TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
];

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  merchant: "Merchant",
  support: "Support",
  logistics: "Delivery Boy (Logistics)",
  customer: "Customer",
  doctor: "Doctor",
};

const INITIAL_USER_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "merchant",
  status: "active",
};

export function AdminUsersPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = usePlatformUsers(params);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_USER_FORM);

  const openAddModal = () => {
    setEditingUserId(null);
    setForm(INITIAL_USER_FORM);
    setModalMode("add");
  };

  const openEditModal = (user: PlatformUser) => {
    setEditingUserId(user.id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      password: "",
      role: user.role || "customer",
      status: user.status || "active",
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingUserId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone number are required");
      return;
    }

    if (modalMode === "add") {
      if (!form.password.trim()) {
        toast.error("Password is required for a new user");
        return;
      }
      await createUserMutation.mutateAsync({
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim(),
        password: form.password.trim(),
        role: form.role,
        status: form.status,
      });
    } else if (modalMode === "edit" && editingUserId) {
      await updateUserMutation.mutateAsync({
        id: editingUserId,
        payload: {
          name: form.name.trim(),
          email: form.email.trim() || undefined,
          phone: form.phone.trim(),
          password: form.password.trim() || undefined,
          role: form.role,
          status: form.status,
        },
      });
    }

    closeModal();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage platform users, merchants, and staff"
        actions={
          <Button type="button" onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            Add User
          </Button>
        }
      />
      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader title="All Users" description={`${data?.meta.total ?? 0} users`} icon={<Users className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search users, emails, phone..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Stores</th>
                <th className="px-5 py-3 font-medium">Last Active</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)}
              {!isLoading && data?.data.map((user) => (
                <tr key={user.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-foreground">{user.name || "—"}</p>
                    <p className="text-xs text-muted">{user.email || "—"}</p>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant="info">{ROLE_LABELS[user.role] || user.role || "User"}</Badge>
                  </td>
                  <td className="px-5 py-4 text-muted">{user.phone || "—"}</td>
                  <td className="px-5 py-4 text-muted">{user.storesCount ?? 0}</td>
                  <td className="px-5 py-4 text-muted">{user.lastActive || "—"}</td>
                  <td className="px-5 py-4"><StatusBadge status={user.status || "active"} /></td>
                  <td className="px-5 py-4">
                    <Button type="button" variant="outline" size="sm" onClick={() => openEditModal(user)}>
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
              {!isLoading && (data?.data?.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-sm text-muted">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} pageSize={data.meta.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </div>
        )}
      </DataCard>

      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {modalMode === "add" ? "Add Platform User" : "Edit User"}
                </h3>
                <p className="text-xs text-muted">
                  {modalMode === "add"
                    ? "Create a new admin, merchant, staff, or customer account."
                    : "Update user details, role, or account status."}
                </p>
              </div>
              <button type="button" onClick={closeModal} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Full Name *</label>
                <Input
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Email</label>
                  <Input
                    type="email"
                    placeholder="user@medihealth.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Phone Number *</label>
                  <Input
                    required
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Role</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="merchant">Merchant</option>
                    <option value="support">Support</option>
                    <option value="logistics">Delivery Boy (Logistics)</option>
                    <option value="customer">Customer</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Status</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  {modalMode === "add" ? "Password *" : "New Password (optional)"}
                </label>
                <Input
                  type="password"
                  required={modalMode === "add"}
                  placeholder={modalMode === "add" ? "Enter password" : "Leave blank to keep existing password"}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={createUserMutation.isPending || updateUserMutation.isPending}
                >
                  {modalMode === "add" ? "Create User" : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
