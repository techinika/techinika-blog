import Link from "next/link";
import { cn, generateSlug } from "@/lib/utils";

interface CategoryItem {
  id: string;
  name: string;
  created_at?: string;
}

export default function CategorySidebarNav({
  categories,
  currentSlug,
}: {
  categories: CategoryItem[];
  currentSlug?: string;
}) {
  return (
    <div className="sticky top-20 rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="text-sm font-bold text-gray-900">Categories</h2>
      <ul className="mt-3 space-y-0.5 text-sm">
        <li>
          <Link
            href="/categories/all"
            className={cn(
              "block rounded-md px-2 py-1.5 transition-colors",
              !currentSlug
                ? "bg-blue-50 font-medium text-primary"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
            )}
          >
            All
          </Link>
        </li>
        {categories.map((cat) => {
          const slug = generateSlug(cat.name);
          const active = slug === currentSlug;
          return (
            <li key={cat.id}>
              <Link
                href={`/categories/${slug}`}
                className={cn(
                  "block rounded-md px-2 py-1.5 transition-colors",
                  active
                    ? "bg-blue-50 font-medium text-primary"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                )}
              >
                {cat.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
