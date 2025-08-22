// src/contactApi.ts
export interface IdentifyRequest {
  email?: string | null;
  phoneNumber?: string | null;
}

export interface IdentifyResponseContact {
  primaryContactId: number;
  emails: string[];
  phoneNumbers: string[];
  secondaryContactIds: number[];
}

export interface IdentifyResponse {
  contact: IdentifyResponseContact;
}

const BASE = "http://localhost:4000"; // backend origin
const IDENTIFY_PATH = "/api/identify";

export async function identifyContact(email?: string | null, phoneNumber?: string | null): Promise<IdentifyResponse> {
  const payload: IdentifyRequest = {
    email: email ?? null,
    phoneNumber: phoneNumber ?? null,
  };

  const res = await fetch(`${BASE}${IDENTIFY_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    // try to read error message from backend if available
    const text = await res.text();
    throw new Error(`Request failed: ${res.status} ${res.statusText} ${text}`);
  }
  
  const data = await res.json();
  return data as IdentifyResponse;
}

export async function deleteContact(id: number): Promise<void> {
  const res = await fetch(`${BASE}/api/contacts/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Delete failed: ${res.status} ${res.statusText} ${text}`);
  }
}
