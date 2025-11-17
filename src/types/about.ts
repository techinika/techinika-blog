export interface PackageItem {
  id: string;
  title: string;
  price: string;
  description: string;
  features: string[];
}

export interface PackageGroup {
  name: string;
  icon: React.ElementType;
  color: string;
  packages: PackageItem[];
}

export type ServiceRequest = {
  package_id: string;
  package_title: string;
  package_price: string;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  details: string;
};
