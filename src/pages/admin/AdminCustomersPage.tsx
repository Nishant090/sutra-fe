import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, Trash2, X, XCircle } from "lucide-react";

import Button from "../../components/ui/Button";
import {
  deleteAdminCustomer,
  getAdminCustomers,
  unverifyAdminCustomer,
  verifyAdminCustomer,
  type AdminCustomer,
} from "../../features/customers/api/adminCustomer.api";
import { formatDate } from "../../lib/format";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<AdminCustomer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadCustomers() {
      try {
        const data = await getAdminCustomers();
        if (ignore) return;
        setCustomers(data);
        setError("");
      } catch (err: unknown) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load customers"
          );
        }
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void loadCustomers();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  async function handleVerify(customerId: string) {
    setWorkingId(customerId);
    setError("");
    try {
      const updated = await verifyAdminCustomer(customerId);
      setCustomers((prev) =>
        prev.map((c) => (c._id === customerId ? updated : c))
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to verify customer"
      );
    } finally {
      setWorkingId(null);
    }
  }

  async function handleUnverify(customerId: string) {
    setWorkingId(customerId);
    setError("");
    try {
      const updated = await unverifyAdminCustomer(customerId);
      setCustomers((prev) =>
        prev.map((c) => (c._id === customerId ? updated : c))
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to unverify customer"
      );
    } finally {
      setWorkingId(null);
    }
  }

  function handleDeleteClick(customer: AdminCustomer) {
    setDeleteError("");
    setDeletingCustomer(customer);
  }

  function handleCloseDeleteDialog() {
    if (deleting) return;
    setDeletingCustomer(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!deletingCustomer) return;

    try {
      setDeleting(true);
      setDeleteError("");
      await deleteAdminCustomer(deletingCustomer._id);
      setCustomers((prev) =>
        prev.filter((c) => c._id !== deletingCustomer._id)
      );
      setDeletingCustomer(null);
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete customer. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Customers</h1>
          <p className="text-sm text-text-secondary">
            View, verify, or remove customer accounts.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => {
            setIsLoading(true);
            setReloadKey((k) => k + 1);
          }}
          disabled={isLoading}
        >
          <RefreshCw size={16} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          Loading customers...
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-text-secondary">
          No customers found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background/60 text-xs uppercase text-text-secondary">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => {
                const isBusy = workingId === customer._id;
                return (
                  <tr key={customer._id} className="hover:bg-background/40">
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {customer.name}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {customer.email}
                    </td>
                    <td className="px-4 py-3">
                      {customer.isVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-600">
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {customer.isVerified ? (
                          <button
                            type="button"
                            onClick={() => void handleUnverify(customer._id)}
                            disabled={isBusy}
                            aria-label={`Unverify ${customer.name}`}
                            title="Unverify customer"
                            className="rounded-lg p-2 text-amber-600 transition-colors hover:bg-amber-500/10 disabled:opacity-50 cursor-pointer"
                          >
                            <XCircle size={18} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleVerify(customer._id)}
                            disabled={isBusy}
                            aria-label={`Verify ${customer.name}`}
                            title="Verify customer"
                            className="rounded-lg p-2 text-emerald-600 transition-colors hover:bg-emerald-500/10 disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(customer)}
                          disabled={isBusy}
                          aria-label={`Delete ${customer.name}`}
                          title="Delete customer"
                          className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-red-50 hover:text-danger disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation dialog */}
      {deletingCustomer && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-customer-title"
            aria-describedby="delete-customer-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex size-12 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="text-red-600" size={24} />
              </div>

              <button
                type="button"
                onClick={handleCloseDeleteDialog}
                disabled={deleting}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-text-secondary hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="delete-customer-title"
              className="mt-4 text-lg font-semibold text-text-primary"
            >
              Delete Customer?
            </h2>

            <p
              id="delete-customer-description"
              className="mt-2 text-sm text-text-secondary"
            >
              Are you sure you want to delete{" "}
              <span className="font-semibold text-text-primary">
                {deletingCustomer.name}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDeleteDialog}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                type="button"
                variant="danger"
                onClick={() => void handleConfirmDelete()}
                loading={deleting}
              >
                Delete Customer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
