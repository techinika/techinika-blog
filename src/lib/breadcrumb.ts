export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function generateBreadcrumbSchema(
  items: BreadcrumbItem[],
  baseUrl: string = "https://techinika.com"
) {
  const breadcrumbs = items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`,
  }));

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs,
  };
}

export function generateArticleBreadcrumbs(
  title: string,
  category?: string,
  baseUrl: string = "https://techinika.com"
) {
  const items: BreadcrumbItem[] = [
    { name: "Home", url: "/" },
  ];

  if (category) {
    items.push({
      name: category,
      url: `/categories/${category.toLowerCase()}`,
    });
  }

  items.push({ name: title, url: "" });

  return generateBreadcrumbSchema(items, baseUrl);
}

export function generateCategoryBreadcrumbs(
  category: string,
  baseUrl: string = "https://techinika.com"
) {
  return generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: category, url: `/categories/${category.toLowerCase()}` },
    ],
    baseUrl
  );
}

export function generateEventBreadcrumbs(
  title: string,
  baseUrl: string = "https://techinika.com"
) {
  return generateBreadcrumbSchema(
    [
      { name: "Home", url: "/" },
      { name: "Events", url: "/events" },
      { name: title, url: "" },
    ],
    baseUrl
  );
}

export function generateOpportunityBreadcrumbs(
  title: string,
  type?: string,
  baseUrl: string = "https://techinika.com"
) {
  const items: BreadcrumbItem[] = [
    { name: "Home", url: "/" },
    { name: "Opportunities", url: "/opportunities" },
  ];

  if (type) {
    items.push({ name: type, url: `/opportunities?type=${type.toLowerCase()}` });
  }

  items.push({ name: title, url: "" });

  return generateBreadcrumbSchema(items, baseUrl);
}
