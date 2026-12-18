import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import Button from "../../../components/ui/Button";
import {
  addAddress,
  deleteAddress,
  getAccountError,
  getAddresses,
  updateAddress,
} from "../api/account.api";
import type { AddressFormValues } from "../schemas/account.schema";
import type { SavedAddress } from "../types/account.type";
import AddressForm from "./AddressForm";

const MAX_ADDRESSES = 5;

const EMPTY_ADDRESS: AddressFormValues = {
  label: "",
  fullName: "",
  phone: "",
  province: "",
  district: "",
  municipality: "",
  ward: "",
  street: "",
  landmark: "",
  isDefault: false,
};

// What the page is doing right now
type Mode =
  | { type: "list" }
  | { type: "add" }
  | { type: "edit"; address: SavedAddress };

export default function AddressesSection() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState<Mode>({ type: "list" });

  // The address being deleted / made default right now
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const list = await getAddresses();
        if (!ignore) setAddresses(list);
      } catch (err: unknown) {
        if (!ignore) setError(getAccountError(err));
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    void load();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleAdd(values: AddressFormValues) {
    setAddresses(await addAddress(values));
    setMode({ type: "list" });
  }

  async function handleEdit(addressId: string, values: AddressFormValues) {
    setAddresses(await updateAddress(addressId, values));
    setMode({ type: "list" });
  }

  async function handleMakeDefault(addressId: string) {
    setWorkingId(addressId);
    setError("");

    try {
      setAddresses(await updateAddress(addressId, { isDefault: true }));
    } catch (err: unknown) {
      setError(getAccountError(err));
    }

    setWorkingId(null);
  }

  async function handleDelete(addressId: string) {
    setWorkingId(addressId);
    setError("");

    try {
      setAddresses(await deleteAddress(addressId));
      setConfirmDeleteId(null);
    } catch (err: unknown) {
      setError(getAccountError(err));
    }

    setWorkingId(null);
  }

  if (isLoading) {
    return (
      <p className="text-sm text-text-secondary">Loading your addresses...</p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">
            Saved addresses
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Choose one at checkout to fill in your delivery details. You can
            save up to {MAX_ADDRESSES}.
          </p>
        </div>

        {mode.type === "list" && addresses.length < MAX_ADDRESSES && (
          <Button
            leftIcon={<Plus size={16} />}
            onClick={() =>
              setMode({ type: "add" })
            }
          >
            Add address
          </Button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="mt-6">
        {mode.type === "add" && (
          <AddressForm
            initial={{
              ...EMPTY_ADDRESS,
              // The first address is the default automatically
              isDefault: addresses.length === 0,
            }}
            submitLabel="Save address"
            onSubmit={handleAdd}
            onCancel={() => setMode({ type: "list" })}
          />
        )}

        {mode.type === "edit" && (
          <AddressForm
            initial={{
              label: mode.address.label,
              fullName: mode.address.fullName,
              phone: mode.address.phone,
              province: mode.address.province,
              district: mode.address.district,
              municipality: mode.address.municipality,
              ward: mode.address.ward,
              street: mode.address.street,
              landmark: mode.address.landmark,
              isDefault: mode.address.isDefault,
            }}
            submitLabel="Save changes"
            onSubmit={(values) => handleEdit(mode.address._id, values)}
            onCancel={() => setMode({ type: "list" })}
          />
        )}

        {mode.type === "list" &&
          (addresses.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
              <h3 className="font-semibold text-text-primary">
                No saved addresses yet
              </h3>

              <p className="mt-1 text-sm text-text-secondary">
                Save an address here, or tick "Save this address" at checkout.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <li
                  key={address._id}
                  className="flex flex-col rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-text-primary">
                      {address.label || address.fullName}
                    </h3>

                    {address.isDefault && (
                      <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-semibold text-primary">
                        Default
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex-1 space-y-0.5 text-sm text-text-secondary">
                    {address.label && (
                      <p className="font-medium text-text-primary">
                        {address.fullName}
                      </p>
                    )}
                    <p>{address.phone}</p>
                    <p>{address.street}</p>
                    <p>
                      Ward {address.ward}, {address.municipality}
                    </p>
                    <p>
                      {address.district}, {address.province}
                    </p>
                    {address.landmark && <p>Landmark: {address.landmark}</p>}
                  </div>

                  {confirmDeleteId === address._id ? (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-text-primary">
                        Delete this address?
                      </p>

                      <div className="mt-3 flex gap-3">
                        <Button
                          size="sm"
                          variant="danger"
                          loading={workingId === address._id}
                          onClick={() => void handleDelete(address._id)}
                        >
                          Yes, delete
                        </Button>

                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={workingId === address._id}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Keep
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setMode({ type: "edit", address })}
                      >
                        Edit
                      </Button>

                      {!address.isDefault && (
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={workingId === address._id}
                          disabled={workingId !== null}
                          onClick={() => void handleMakeDefault(address._id)}
                        >
                          Make default
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={workingId !== null}
                        onClick={() => setConfirmDeleteId(address._id)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ))}
      </div>
    </div>
  );
}