"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  Ruler,
  X,
} from "lucide-react";
import type { ProjectItem } from "@/types/cms";

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onEnquireProject: (projectTitle: string) => void;
}

const FILTER_TABS = [
  "All",
  "Residential",
  "Commercial",
  "Villas",
  "Apartments",
  "Interior Projects",
  "Completed Projects",
  "Ongoing Projects",
];

export function ProjectsSection({
  projects,
  onEnquireProject,
}: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    if (activeFilter === "Completed Projects") {
      return projects.filter((p) => p.status === "Completed");
    }
    if (activeFilter === "Ongoing Projects") {
      return projects.filter((p) => p.status === "Ongoing");
    }
    return projects.filter(
      (p) => p.category.toLowerCase() === activeFilter.toLowerCase()
    );
  }, [projects, activeFilter]);

  const openModal = (project: ProjectItem) => {
    setSelectedProject(project);
    setActiveImageIdx(0);
  };

  return (
    <section id="projects" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
              Project Portfolio
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
              Crafted Spaces &amp; Landmark Developments
            </h2>
            <p className="mt-4 text-base text-[#64748B] leading-relaxed">
              Explore our residential villas, commercial hubs, apartments, and
              bespoke interior projects.
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-10 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#123B6D] text-white shadow-sm"
                    : "bg-[#F5F8FC] text-[#64748B] hover:bg-slate-200/70 hover:text-[#0A2342]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Portfolio Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-[#F5F8FC] p-12 text-center text-[#64748B]">
            No projects found in this category yet.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                onClick={() => openModal(project)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-64 w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      project.images?.[0] ||
                      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
                    }
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342]/75 via-transparent to-transparent opacity-80" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0A2342] shadow-sm">
                      {project.category}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
                        project.status === "Completed"
                          ? "bg-emerald-600 text-white"
                          : "bg-[#D4AF37] text-[#0A2342]"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0A2342] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" />
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#0A2342] group-hover:text-[#123B6D] transition-colors">
                    {project.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#123B6D]" />
                      {project.location}
                    </span>
                    {project.completionYear && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#123B6D]" />
                        {project.completionYear}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-[#64748B] line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                  {project.areaOrSpecs && (
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-medium text-[#123B6D]">
                      <Ruler className="h-3.5 w-3.5" />
                      {project.areaOrSpecs}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2342]/75 p-4 backdrop-blur-sm"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0A2342] shadow-md hover:bg-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Image Gallery */}
              <div className="relative h-72 sm:h-96 w-full bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    selectedProject.images?.[activeImageIdx] ||
                    selectedProject.images?.[0] ||
                    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
                  }
                  alt={selectedProject.title}
                  className="h-full w-full object-cover"
                />

                {selectedProject.images && selectedProject.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setActiveImageIdx((prev) =>
                          prev === 0
                            ? selectedProject.images.length - 1
                            : prev - 1
                        )
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0A2342] shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() =>
                        setActiveImageIdx((prev) =>
                          prev === selectedProject.images.length - 1
                            ? 0
                            : prev + 1
                        )
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0A2342] shadow hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F5F8FC] px-3 py-1 text-xs font-semibold text-[#123B6D]">
                    {selectedProject.category}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedProject.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {selectedProject.status}
                  </span>
                  {selectedProject.completionYear && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      Year: {selectedProject.completionYear}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-2xl sm:text-3xl font-bold text-[#0A2342]">
                  {selectedProject.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-5 text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#123B6D]" />
                    {selectedProject.location}
                  </span>
                  {selectedProject.areaOrSpecs && (
                    <span className="inline-flex items-center gap-1.5">
                      <Ruler className="h-4 w-4 text-[#123B6D]" />
                      {selectedProject.areaOrSpecs}
                    </span>
                  )}
                </div>

                <p className="mt-5 text-base text-[#172033] leading-relaxed">
                  {selectedProject.description}
                </p>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const title = selectedProject.title;
                      setSelectedProject(null);
                      onEnquireProject(title);
                    }}
                    className="flex-1 rounded-xl bg-[#123B6D] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
                  >
                    Enquire About Similar Project
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="rounded-xl border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
