// The seven sections of the header menu, and the address of each section page.
// "New In" is the home page, which shows every product.
export const SECTIONS = [
  {
    name: "The Luna Bag",
    slug: "the-luna-bag",
    href: "/collections/the-luna-bag",
  },
  { name: "New In", slug: "new-in", href: "/" },
  { name: "Bags", slug: "bags", href: "/collections/bags" },
  { name: "Women", slug: "women", href: "/collections/women" },
  { name: "Men", slug: "men", href: "/collections/men" },
  { name: "Gifts", slug: "gifts", href: "/collections/gifts" },
  { name: "Explore", slug: "explore", href: "/collections/explore" },
];

// The sections that have their own page (everything except "New In").
export const COLLECTION_SECTIONS = SECTIONS.filter((s) => s.name !== "New In");

export function sectionBySlug(slug: string) {
  return COLLECTION_SECTIONS.find((s) => s.slug === slug);
}

export function sectionHref(name: string) {
  return SECTIONS.find((s) => s.name === name)?.href ?? "/";
}
