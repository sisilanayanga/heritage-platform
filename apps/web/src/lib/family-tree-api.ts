export type Person = {
  id: string;
  tenantId: string;
  name: string;
  firstName?: string | null;
  surname?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FamilyTreeNode = {
  person: Person;
  spouse?: Person;
  children?: FamilyTreeNode[];
  siblings?: Person[];
  parents?: FamilyTreeNode[];
  generationLevel?: number;
};

export type PersonForm = {
  name: string;
  firstName: string;
  surname: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api";
const TENANT_ID = import.meta.env.VITE_TENANT_ID ?? "tenant-sokhulu";
const API_TOKEN = import.meta.env.VITE_API_TOKEN ?? "";

export function getDisplayName(person: Person | null | undefined) {
  if (!person) return "Unknown person";
  return person.name || [person.firstName, person.surname].filter(Boolean).join(" ") || "Unknown person";
}

export function computeFullName(form: PersonForm) {
  return form.name.trim() || [form.firstName.trim(), form.surname.trim()].filter(Boolean).join(" ") || "Unknown Person";
}

export function emptyPersonForm(): PersonForm {
  return {
    name: "",
    firstName: "",
    surname: "",
  };
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("x-tenant-id", TENANT_ID);
  headers.set("Content-Type", "application/json");

  if (API_TOKEN) {
    headers.set("Authorization", `Bearer ${API_TOKEN}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      if (payload?.message) {
        message = payload.message;
      }
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
