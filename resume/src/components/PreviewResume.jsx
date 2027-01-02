import { useRef, useState, useEffect } from "react";
import {
  Image,
  FileText,
  Loader2,
  Check,
  ChevronDown,
  Settings2,
  WandSparkles,
  Palette,
  Type,
  LayoutTemplate,
  Paintbrush,
  FlipHorizontal,
  FlipVertical,
  LucideLayoutDashboard,
} from "lucide-react";

import {
  exportResumePDF,
  exportResumePNG,
  exportResumeDOCX,
} from "../util/resumeExportEngine.js";

import { ResumeDataComponent } from "../helper/resumeComponentData.js";
import { RESUME_TEMPLATES } from "./templates/index.js";
import TemplateGallery from "./TemplateGallery";
import TemplatePreview from "./TemplatePreview";

const ACCENT_COLORS = [
  { label: "Purple", value: "#9333ea" },
  { label: "Blue", value: "#2563eb" },
  { label: "Green", value: "#16a34a" },
  { label: "Red", value: "#dc2626" },
  { label: "Orange", value: "#f97316" },
];

const FONT_OPTIONS = ["Calibri", "Cambria", "Arial", "Times New Roman", "Georgia"];
const LAYOUT_OPTIONS = ["Classic", "Modern", "Minimal"];

const ResumePreview = ({ resume }) => {
  const [layoutWidth, setLayoutWidth] = useState(794);
  const [layoutHeight, setLayoutHeight] = useState(1123);
  const [activeId, setActiveId] = useState(
    resume?.templateId || RESUME_TEMPLATES[0].id,
  );
  const [openCustomize, setOpenCustomize] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const [templateCustomizations, setTemplateCustomizations] = useState({});

  const getDefaultCustomization = (template) => ({
    bg_image: template?.config?.background?.color || "#ffffff",
    shape_image: template?.config?.shapes?.[0]?.shape || "rounded-full",
    fontFamily: template?.config?.font?.family || FONT_OPTIONS[0],
    accentColor: template?.config?.colors?.primary || ACCENT_COLORS[0].value,
    layoutStyle: template?.config?.layout?.style || LAYOUT_OPTIONS[0],
    pageMargin: template?.config?.layout?.margin || 20,
  });

  const [activeCustomization, setActiveCustomization] = useState(
    getDefaultCustomization(RESUME_TEMPLATES[0]),
  );

  const containerRef = useRef(null);
  const exportPortal = useRef(null);

  // ─────────────────────────────
  // Responsive preview scale
  // ─────────────────────────────
  useEffect(() => {
    const compute = () => {
      if (!containerRef.current) return;

      const scale = containerRef.current.clientWidth / layoutWidth;

      setPreviewScale(Math.max(0.4, Math.min(1, scale)));
    };

    compute();

    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);

    return () => ro.disconnect();
  }, [layoutWidth]);

  const data = ResumeDataComponent(resume);

  const selectedTemplate =
    RESUME_TEMPLATES.find((t) => t.id === activeId) || RESUME_TEMPLATES[0];
  const selectedConfig = selectedTemplate?.config || {};

  const Active = selectedTemplate.component || RESUME_TEMPLATES[0].component;

  useEffect(() => {
    const saved = templateCustomizations[activeId];
    const next = {
      ...getDefaultCustomization(selectedTemplate),
      ...(saved || {}),
    };

    setActiveCustomization(next);
  }, [activeId, selectedTemplate, templateCustomizations]);

  const updateActiveCustomization = (updates) => {
    setTemplateCustomizations((prev) => ({
      ...prev,
      [activeId]: {
        ...(prev[activeId] || {}),
        ...updates,
      },
    }));

    setActiveCustomization((prev) => ({ ...prev, ...updates }));
  };

  // Bundle every customization choice into one props object so the live
  // preview and the hidden export portal always render identically.
  const customization = {
    ...activeCustomization,
    templateConfig: selectedConfig,
    templateDefinition: selectedTemplate,
  };

  // ─────────────────────────────
  // PDF EXPORT
  // ─────────────────────────────
  const exportPdf = async () => {
    setExporting(true);
    try {
      const node = exportPortal.current;
      const filename = data?.profile?.fullName || "resume";

      await exportResumePDF(node, filename);

      setExported(true);
      setTimeout(() => setExported(false), 2500);
    } catch (err) {
      console.error(err);
      alert("Export failed: " + err.message);
    } finally {
      setExporting(false);
    }
  };

  // ─────────────────────────────
  // PNG EXPORT
  // ─────────────────────────────
  const exportPng = async () => {
    setExporting(true);
    try {
      const node = exportPortal.current;
      const filename = data?.profile?.fullName || "resume";

      await exportResumePNG(node, filename);

      setExported(true);
      setTimeout(() => setExported(false), 2500);
    } catch (err) {
      console.error(err);
      alert("Export failed: " + err.message);
    } finally {
      setExporting(false);
    }
  };

  // ─────────────────────────────
  // DOCX EXPORT
  // ─────────────────────────────
  const exportDocx = async () => {
    setExporting(true);
    try {
      const filename = data?.profile?.fullName || "resume";
      await exportResumeDOCX(data, filename, activeId);
      setExported(true);
      setTimeout(() => setExported(false), 2500);
    } catch (err) {
      console.error(err);
      alert("Export failed: " + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 py-6 px-4 w-full">
      {/* Template gallery (live thumbnails) */}
      <TemplateGallery
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
        data={data}
        customization={customization}
      />

      {/* ─────────────────────────────
          EXPORT BUTTONS
      ───────────────────────────── */}
      <div className="flex gap-3 flex-wrap justify-center">
        <button
          onClick={exportPdf}
          disabled={exporting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ background: "var(--gradient-primary)" }}
        >
          {exporting ? (
            <Loader2 size={15} className="animate-spin" />
          ) : exported ? (
            <Check size={15} />
          ) : (
            <FileText size={15} />
          )}

          {exporting ? "Exporting..." : exported ? "Done!" : "Export PDF"}
        </button>

        <button
          onClick={exportDocx}
          disabled={exporting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ background: "var(--gradient-primary)" }}
        >
          {exporting ? (
            <Loader2 size={15} className="animate-spin" />
          ) : exported ? (
            <Check size={15} />
          ) : (
            <FileText size={15} />
          )}

          {exporting ? "Exporting..." : exported ? "Done!" : "Export DOCX"}
        </button>

        <button
          onClick={exportPng}
          disabled={exporting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border text-gray-700 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {exporting ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Image size={15} />
          )}
          Export PNG
        </button>

        <div>
          <button
            className="flex items-center gap-2 px-5 py-2.5 border rounded-xl bg-green-800/80 text-white transition hover:scale-105"
            onClick={() => setOpenCustomize(!openCustomize)}
          >
            <Settings2 /> <span>Customize</span>
            <ChevronDown
              className={`transition-transform duration-300 ease-in-out ${openCustomize ? "rotate-180" : "rotate-0"}`}
            />
          </button>
        </div>
      </div>

      {/* open customize */}
      {openCustomize && (
        <div className="w-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-xl font-bold text-gradient-primary">
                <Paintbrush className="h-5 w-5 text-color-1" />
                Theme & Style
                <Palette className="h-5 w-5 text-color-1" />
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Personalize the appearance of your resume including colors,
                layout, fonts and page size.
              </p>
            </div>
          </div>

          {/* Divider */}
          <div className="my-5 h-px w-full bg-linear-to-r from-transparent via-purple-400 to-transparent" />

          {/* Settings */}
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {/* Background */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <Palette className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">
                  Background Color
                </h4>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Choose page color</span>

                <input
                  type="color"
                  className="h-10 w-16 cursor-pointer rounded border"
                  value={activeCustomization.bg_image}
                  onChange={(e) => updateActiveCustomization({ bg_image: e.target.value })}
                />
              </div>
            </div>

            {/* Resize */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <FlipHorizontal className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">Resume Size</h4>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <FlipVertical className="text-purple-400" />

                  <label className="w-16 text-sm text-gray-500">Height</label>

                  <input
                    type="number"
                    value={layoutHeight}
                    onChange={(e) =>
                      setLayoutHeight(Number(e.target.value) || 0)
                    }
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-center"
                  />

                  <span className="text-gray-500">px</span>
                </div>

                <div className="flex items-center gap-3">
                  <FlipHorizontal className="text-purple-400" />

                  <label className="w-16 text-sm text-gray-500">Width</label>

                  <input
                    type="number"
                    value={layoutWidth}
                    onChange={(e) =>
                      setLayoutWidth(Number(e.target.value) || 0)
                    }
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-center"
                  />

                  <span className="text-gray-500">px</span>
                </div>

                <div className="flex items-center gap-3">
                  <FlipHorizontal className="text-purple-400" />

                  <label className="w-16 text-sm text-gray-500">Margin</label>

                  <input
                    type="number"
                    min={0}
                    value={activeCustomization.pageMargin}
                    onChange={(e) =>
                      updateActiveCustomization({ pageMargin: Number(e.target.value) || 0 })
                    }
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 text-center"
                  />

                  <span className="text-gray-500">px</span>
                </div>
              </div>
            </div>

            {/* Font */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <Type className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">Font Family</h4>
              </div>

              <select
                value={activeCustomization.fontFamily}
                onChange={(e) => updateActiveCustomization({ fontFamily: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>

            {/* Accent */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <Paintbrush className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">Accent Color</h4>
              </div>

              <div className="flex gap-3">
                {ACCENT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    aria-label={c.label}
                    onClick={() => updateActiveCustomization({ accentColor: c.value })}
                    className={`h-8 w-8 rounded-full transition ${
                      activeCustomization.accentColor === c.value
                        ? "ring-2 ring-offset-2 ring-purple-500"
                        : ""
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            {/* Profile Shape */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <Image className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">Profile Shape</h4>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  className={`rounded-lg border px-4 py-2 text-sm transition ${
                    activeCustomization.shape_image === "rounded-full"
                      ? "border-purple-500 bg-purple-50 text-purple-700"
                      : "hover:bg-gray-50"
                  }`}
                  onClick={() => updateActiveCustomization({ shape_image: "rounded-full" })}
                >
                  Circle
                </button>

                <button
                  type="button"
                  className={`rounded-lg border px-4 py-2 text-sm transition ${
                    activeCustomization.shape_image === "rounded-xl"
                      ? "border-purple-500 bg-purple-50 text-purple-700"
                      : "hover:bg-gray-50"
                  }`}
                  onClick={() => updateActiveCustomization({ shape_image: "rounded-xl" })}
                >
                  Square
                </button>
              </div>
            </div>

            {/* Layout */}
            <div className="rounded-xl border border-gray-200 p-4 hover:border-purple-300 transition">
              <div className="mb-4 flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-purple-500" />
                <h4 className="font-semibold text-gray-800">Layout</h4>
              </div>

              <select
                value={activeCustomization.layoutStyle}
                onChange={(e) => updateActiveCustomization({ layoutStyle: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                {LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Large live preview of selected template */}
      <TemplatePreview
        activeComponent={Active}
        data={data}
        customization={customization}
        templateDefinition={selectedTemplate}
        layoutWidth={layoutWidth}
        layoutHeight={layoutHeight}
      />

      {/* ─────────────────────────────
          EXPORT PORTAL (MATCHES LAYOUT WIDTH/HEIGHT)
          Outer wrapper is 0×0 + overflow:hidden so it can NEVER expand
          page scroll area. Inner node keeps the configured page size so
          exportResumePDF and exportResumePNG capture the current layout.
      ───────────────────────────── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 0,
          height: 0,
          overflow: "hidden",
        }}
      >
        <div
          ref={exportPortal}
          style={{
            width: `${layoutWidth}px`,
            minHeight: `${layoutHeight}px`,
            background: "#fff",
            overflow: "visible",
            fontFamily: activeCustomization.fontFamily,
            boxSizing: 'border-box',
            padding: `${activeCustomization.pageMargin}px`,
          }}
        >
          <Active
            data={data}
            template={selectedTemplate}
            pageMargin={activeCustomization.pageMargin}
            {...customization}
          />
        </div>
      </div>
    </div>
  );
};

export default ResumePreview;