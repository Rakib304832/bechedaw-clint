const fallbackPhotos: { keywords: string[]; url: string }[] = [
  {
    keywords: ["phone", "tablet", "mobile"],
    url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?q=80&w=1200&auto=format&fit=crop",
  },
  {
    keywords: ["electronic", "laptop", "camera", "gadget"],
    url: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=1200&auto=format&fit=crop",
  },
  {
    keywords: ["furniture", "desk", "home"],
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1200&auto=format&fit=crop",
  },
  {
    keywords: ["book"],
    url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=1200&auto=format&fit=crop",
  },
  {
    keywords: ["fashion", "cloth"],
    url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1200&auto=format&fit=crop",
  },
  {
    keywords: ["vehicle", "bike", "car"],
    url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=1200&auto=format&fit=crop",
  },
];

const defaultPhoto =
  "https://images.unsplash.com/photo-1560847323-0c9f7ed4b5f4?q=80&w=1200&auto=format&fit=crop";

/** The API may return listings without uploaded images; supply a category photo. */
export function listingImage(images: string[] | undefined, category = ""): string {
  if (images && images.length > 0 && images[0]) return images[0];
  const lower = category.toLowerCase();
  const match = fallbackPhotos.find((entry) =>
    entry.keywords.some((keyword) => lower.includes(keyword))
  );
  return match ? match.url : defaultPhoto;
}

export function categoryImage(name: string): string {
  return listingImage(undefined, name);
}

export function formatBDT(amount: number | undefined | null): string {
  const value = Number(amount || 0);
  return `৳${value.toLocaleString("en-BD")}`;
}

export function formatDate(value: string | undefined | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
