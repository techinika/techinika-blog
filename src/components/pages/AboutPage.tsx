"use client"

import React, { useState, useEffect } from "react";
import {
  Goal,
  Eye,
  Zap,
  Package,
  Check
} from "lucide-react";
import { PackageCard } from "../parts/PackageCard";
import { RequestForm } from "../parts/RequestForm";
import { InfoCard } from "../parts/AboutInfoCard";
import { PackageItem } from "@/types/about";
import { PACKAGE_GROUPS } from "@/lib/static-data/packages";

export default function AboutPage() {
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
    null
  );
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(
    null
  );

  const handleSelectPackage = (pkg: PackageItem) => {
    setSelectedPackageId(pkg.id);
    setSelectedPackage(pkg);
    window.scrollTo({ top: 350, behavior: "smooth" });
  };

  const handleClearSelection = () => {
    setSelectedPackageId(null);
    setSelectedPackage(null);
  };

  return (
    <div className="font-sans min-h-screen bg-gray-50">
      <header className="bg-primary pt-16 pb-20 text-white rounded-b-3xl shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start">
            <Package className="w-12 h-12 mr-5 text-blue-200" />
            <div>
              <p className="text-sm font-semibold uppercase opacity-80">
                About Us & Services
              </p>
              <h1 className="text-4xl font-extrabold mt-1 leading-tight">
                {`Documenting and Promoting Rwanda's Tech`}
              </h1>
              <p className="mt-3 text-lg opacity-90 max-w-4xl">
                Techinika is the premier bilingual media platform dedicated to
                elevating the technology ecosystem in Rwanda.
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        {/* --- WHO WE ARE Section --- */}
        <section
          id="who-we-are"
          className="bg-white p-6 sm:p-10 rounded-xl shadow-xl mb-12 border border-gray-100"
        >
          <h2 className="text-3xl font-extrabold text-gray-900 border-b pb-4 mb-8">
            Who We Are
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Mission */}
            <InfoCard
              icon={Goal}
              title="Our Mission"
              text="To report, preserve, and promote Rwanda’s technology journey while empowering individuals, businesses, and communities to share stories that inspire innovation and digital growth."
              color="text-primary"
            />
            {/* Vision */}
            <InfoCard
              icon={Eye}
              title="Our Vision"
              text="To become Rwanda’s most trusted and dynamic tech publishing platform; supporting visibility, awareness, and collaboration across the entire technology ecosystem."
              color="text-primary"
            />
            {/* Summary */}
            <InfoCard
              icon={Zap}
              title="What We Do"
              text="We publish daily tech news, event coverage, and opportunities, and operate as a content creation/consultancy service to help organizations tell impactful tech-driven stories."
              color="text-emerald-600"
            />
          </div>

          <div className="mt-10 pt-6 border-t border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              Core Values
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                "Accuracy",
                "Inclusivity (EN & RW)",
                "Community",
                "Integrity",
                "Impact-Focused",
                "Creativity",
              ].map((val) => (
                <div
                  key={val}
                  className="flex items-center text-sm font-medium text-gray-700 bg-gray-50 p-3 rounded-full justify-center"
                >
                  <Check className="w-4 h-4 mr-1 text-green-500 flex-shrink-0" />
                  {val}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="packages-request" className="mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8 pt-4">
            Our Professional Services
          </h2>

          {selectedPackage ? (
            <RequestForm
              selectedPackage={selectedPackage}
              onCancel={handleClearSelection}
            />
          ) : (
            <div className="space-y-10">
              {PACKAGE_GROUPS.map((group) => (
                <div
                  key={group.name}
                  className="p-6 bg-white rounded-xl shadow-md border border-gray-100"
                >
                  <div className="flex items-center mb-6 border-b pb-3">
                    <group.icon className={`w-6 h-6 mr-3 ${group.color}`} />
                    <h3 className="text-2xl font-bold text-gray-800">
                      {group.name}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {group.packages.map((pkg) => (
                      <PackageCard
                        key={pkg.id}
                        pkg={pkg}
                        groupColor={group.color}
                        isSelected={selectedPackageId === pkg.id}
                        onSelect={() => handleSelectPackage(pkg)}
                      />
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-center text-sm text-gray-500 pt-4">
                *All prices are in Rwandan Francs (RWF) and are subject to final
                agreement based on project scope.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}


