// A delivery address saved in the customer's account
export interface SavedAddress {
  _id: string;
  label: string; // "Home", "Office" (may be empty)
  fullName: string;
  phone: string;
  province: string;
  district: string;
  municipality: string;
  ward: string;
  street: string;
  landmark: string;
  isDefault: boolean;
}

// What we send when saving or editing an address
export type AddressInput = Omit<SavedAddress, "_id">;

export interface AddressesResponse {
  success: boolean;
  message: string;
  addresses: SavedAddress[];
}