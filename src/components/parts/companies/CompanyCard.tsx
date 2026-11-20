import { CompanyRole, FeaturedStartup } from "@/types/company";
import { ArrowRight, Cpu, MapPin, Zap } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export const CompanyCard: React.FC<{
  company: FeaturedStartup;
  isFeatured?: boolean;
}> = ({ company, isFeatured = false }) => {
  const logoSrc = company.image?.url || company.logo_url || "/techinika.png";
  const roles = (company.roles as CompanyRole[]) || [];

  return (
    <Link
      href={`/companies/${company?.slug}`}
      className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col h-full"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="w-16 h-12 rounded-xl bg-slate-50 border border-slate-200/80 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
          <Image
            src={logoSrc}
            alt={`${company.name} Logo`}
            width={64}
            height={48}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
        {isFeatured && (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            Featured
          </span>
        )}
      </div>

      <h3 className="text-xl font-bold text-slate-950 group-hover:text-primary transition-colors mb-2">
        {company.name}
      </h3>

      {company.description && (
        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
          {company.description}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500 mb-5">
        {company.industry && (
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
            {company.industry}
          </span>
        )}
        {company.country && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {company.country}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {roles.slice(0, 2).map((role, idx) => (
            <span
              key={`${role}-${idx}`}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700"
            >
              {role}
            </span>
          ))}
          {roles.length > 2 && (
            <span className="text-[11px] font-semibold px-2 py-1 text-slate-500">
              +{roles.length - 2}
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-primary shrink-0 group-hover:translate-x-0.5 transition-transform">
          Profile <ArrowRight size={13} />
        </span>
      </div>
    </Link>
  );
};
