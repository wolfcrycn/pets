export type Cat = {
  id: string;
  slug: string;
  name: string;
  englishName: string | null;
  displayName: string;
  ageLabel: string;
  ageMonths: number;
  breed: string;
  sex: "female" | "male" | "unknown";
  sexLabel: string;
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
  favorited?: boolean;
};

export type SuccessStory = {
  id: string;
  title: string;
  excerpt: string;
  catName: string;
  imageUrl: string;
  adopterName: string;
  adopterAvatarUrl: string | null;
  adoptedAt: string;
};

export type Profile = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  verified: boolean;
  donationTotal: number;
  favoriteCount: number;
  applicationCount: number;
};

export type Message = {
  id: string;
  title: string;
  body: string;
  senderName: string;
  read: boolean;
  createdAt: string;
  cat: { slug: string; name: string } | null;
};

export type AdoptionApplicationInput = {
  catSlug: string;
  applicantName: string;
  phone: string;
  address: string;
  housingType: string;
  otherPets: boolean | null;
  homeSize: string;
  enclosedBalcony: boolean | null;
  experience: string;
  commitmentAccepted: boolean;
};

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string };

  if (!response.ok) {
    throw new Error(payload.error || "请求失败，请稍后再试");
  }

  return payload as T;
}

export const api = {
  getHome: () => request<{ featuredCats: Cat[]; story: SuccessStory | null }>("/api/home"),
  getCats: (params: { category?: string | null; q?: string } = {}) => {
    const search = new URLSearchParams();
    if (params.category) search.set("category", params.category);
    if (params.q) search.set("q", params.q);
    const query = search.toString();
    return request<{ cats: Cat[] }>(`/api/cats${query ? `?${query}` : ""}`);
  },
  getCat: (slug: string) => request<{ cat: Cat }>(`/api/cats/${slug}`),
  toggleFavorite: (slug: string) =>
    request<{ favorited: boolean }>(`/api/cats/${slug}/favorite`, { method: "POST" }),
  contactRescuer: (slug: string) =>
    request<{ message: Message }>(`/api/cats/${slug}/contact`, { method: "POST" }),
  getProfile: () => request<{ profile: Profile }>("/api/profile"),
  getMessages: () => request<{ messages: Message[] }>("/api/messages"),
  createAdoptionApplication: (body: AdoptionApplicationInput) =>
    request<{ application: { id: string; status: string; createdAt: string } }>("/api/adoptions", {
      method: "POST",
      body,
    }),
};
