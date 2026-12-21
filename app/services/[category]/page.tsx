import { notFound, redirect } from "next/navigation";
import { getCategory } from "../categories";

// Preserve bookmarks to the former project directories.
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!getCategory(category)) notFound();
  redirect("/services");
}
