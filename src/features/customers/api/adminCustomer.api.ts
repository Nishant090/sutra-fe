import { api } from "../../../lib/axios";

export type AdminCustomer = {
  _id: string;
  name: string;
  email: string;
  isVerified: boolean;
  createdAt: string;
};

type CustomersResponse = {
  success: boolean;
  customers: AdminCustomer[];
};

type CustomerResponse = {
  success: boolean;
  customer: AdminCustomer;
};

export async function getAdminCustomers(): Promise<AdminCustomer[]> {
  const response = await api.get<CustomersResponse>("/api/v1/admin/customers");
  return response.data.customers;
}

export async function verifyAdminCustomer(
  customerId: string
): Promise<AdminCustomer> {
  const response = await api.patch<CustomerResponse>(
    `/api/v1/admin/customers/${customerId}/verify`
  );
  return response.data.customer;
}

export async function unverifyAdminCustomer(
  customerId: string
): Promise<AdminCustomer> {
  const response = await api.patch<CustomerResponse>(
    `/api/v1/admin/customers/${customerId}/unverify`
  );
  return response.data.customer;
}

export async function deleteAdminCustomer(customerId: string): Promise<void> {
  await api.delete(`/api/v1/admin/customers/${customerId}`);
}
