export type Session = {
  authenticated: boolean;
  supabaseConfigured: boolean;
  adminConfigured: boolean;
};

export type Pet = {
  id: string;
  slug: string;
  name: string;
  englishName: string | null;
  displayName: string;
  ageLabel: string;
  ageMonths: number;
  breed: string;
  sex: "female" | "male" | "unknown";
  size: string;
  coatColor: string;
  distanceKm: number;
  imageUrl: string;
  galleryUrls: string[];
  traits: string[];
  tags: string[];
  requirements: string[];
  bio: string;
  status: "available" | "pending" | "adopted";
  featured: boolean;
  displayOrder: number;
  createdAt: string;
};

export type NewPetInput = {
  slug: string;
  name: string;
  englishName: string;
  ageLabel: string;
  ageMonths: number;
  breed: string;
  sex: "female" | "male" | "unknown";
  size: string;
  coatColor: string;
  distanceKm: number;
  imageUrl: string;
  galleryUrls: string[];
  traits: string[];
  tags: string[];
  requirements: string[];
  bio: string;
  status: "available" | "pending" | "adopted";
  featured: boolean;
  displayOrder: number;
};

export type AdoptionApplication = {
  id: string;
  status: "pending" | "reviewing" | "approved" | "rejected";
  applicantName: string;
  phone: string;
  address: string;
  housingType: string;
  otherPets: boolean;
  homeSize: string;
  enclosedBalcony: boolean;
  experience: string;
  commitmentAccepted: boolean;
  createdAt: string;
  cat: {
    id: string;
    slug: string;
    name: string;
    englishName: string | null;
    status: "available" | "pending" | "adopted";
    imageUrl: string;
  } | null;
  profile: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  } | null;
};

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers: options.body
      ? {
          "Content-Type": "application/json",
          ...options.headers,
        }
      : options.headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(payload.error || "请求失败，请稍后再试");
  }

  return payload as T;
}

export const api = {
  getSession: () => request<Session>("/api/admin/session"),
  login: (password: string) =>
    request<{ authenticated: boolean }>("/api/admin/login", {
      method: "POST",
      body: { password },
    }),
  logout: () => request<{ authenticated: boolean }>("/api/admin/logout", { method: "POST" }),
  getPets: () => request<{ pets: Pet[] }>("/api/admin/pets"),
  createPet: (body: NewPetInput) =>
    request<{ pet: Pet }>("/api/admin/pets", {
      method: "POST",
      body,
    }),
  uploadImages: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file));

    const response = await fetch("/api/admin/uploads", {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    const payload = (await response.json().catch(() => ({}))) as { error?: string; urls?: string[] };
    if (!response.ok) {
      throw new Error(payload.error || "图片上传失败");
    }
    return { urls: payload.urls || [] };
  },
  getApplications: () => request<{ applications: AdoptionApplication[] }>("/api/admin/applications"),
  reviewApplication: (id: string) =>
    request<{ application: AdoptionApplication }>(`/api/admin/applications/${id}/review`, { method: "POST" }),
  approveApplication: (id: string) =>
    request<{ application: AdoptionApplication }>(`/api/admin/applications/${id}/approve`, { method: "POST" }),
  rejectApplication: (id: string, reason: string) =>
    request<{ application: AdoptionApplication }>(`/api/admin/applications/${id}/reject`, {
      method: "POST",
      body: { reason },
    }),
};
