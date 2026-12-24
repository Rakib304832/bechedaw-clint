import { CategoriesClient } from "./categories-client";

export const metadata = {
  title: "Categories",
  description: "Browse pre-owned goods by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  return <CategoriesClient />;
}
