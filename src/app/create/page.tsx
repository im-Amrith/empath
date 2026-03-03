"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Globe,
  ArrowRight,
  FileText,
  AlertCircle,
} from "lucide-react";
import { C } from "@/lib/constants";
import UploadZone, { type IngestedFile } from "@/components/create/UploadZone";
import ProcessingSequence from "@/components/create/ProcessingSequence";
import type { StudyModule } from "@/components/create/ProcessingSequence";
import StudyModuleCard from "@/components/create/StudyModuleCard";

type Stage = "upload" | "processing" | "complete";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 120, damping: 16 },
  },
};

export default function CreatePage() {
  const [stage, setStage] = useState<Stage>("upload");
  const [inputText, setInputText] = useState("");
  const [url, setUrl] = useState("");
  const [module, setModule] = useState<StudyModule | null>(null);
  const [apiDone, setApiDone] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState("your notes");
  const controllerRef = useRef<AbortController | null>(null);

  /* ── Trigger the Gemini API call ── */
  const startProcessing = useCallback(
    (text: string, label: string) => {
      if (text.trim().length < 20) return;
      setSourceLabel(label);
      setApiDone(false);
      setApiError(null);
      setModule(null);
      setStage("processing");

      // Abort any prior request
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      (async () => {
        try {
          const res = await fetch("/api/generate-module", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sourceText: text.trim() }),
            signal: controller.signal,
          });

          if (!res.ok) {
            const err = await res.json().catch(() => ({ error: "Unknown error" }));
            throw new Error(err.error || `Server returned ${res.status}`);
          }

          const data: StudyModule = await res.json();
          setModule(data);
          setApiDone(true);
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          const msg =
            err instanceof Error ? err.message : "Something went wrong.";
          setApiError(msg);
          setApiDone(true);
        }
      })();
    },
    [],
  );

  /* ── Handle text submit ── */
  const handleTextSubmit = useCallback(() => {
    startProcessing(inputText, "your pasted notes");
  }, [inputText, startProcessing]);

  /* ── Handle URL submit ── */
  const handleUrlSubmit = useCallback(() => {
    if (!url.trim()) return;
    // Use URL as source text for now (API will process it as-is)
    startProcessing(
      `Please analyze this resource URL and create a study module: ${url.trim()}`,
      "web resource",
    );
  }, [url, startProcessing]);

  /* ── Handle file submit from UploadZone ── */
  const handleFilesAccepted = useCallback(
    (files: IngestedFile[]) => {
      // Build combined source text from file names
      const label = `${files.length} uploaded file${files.length > 1 ? "s" : ""}`;
      const text =
        inputText.trim().length >= 20
          ? inputText
          : `Create a study module based on these uploaded study materials: ${files.map((f) => f.name).join(", ")}. Focus on common academic topics suggested by the filenames.`;
      startProcessing(text, label);
    },
    [inputText, startProcessing],
  );

  /* ── Processing animation finished + API done ── */
  const handleReady = useCallback(() => {
    if (apiError) {
      // Go back to upload on error
      setStage("upload");
    } else {
      setStage("complete");
    }
  }, [apiError]);

  /* ── Reset to start over ── */
  const handleReset = useCallback(() => {
    controllerRef.current?.abort();
    setStage("upload");
    setUrl("");
    setInputText("");
    setModule(null);
    setApiDone(false);
    setApiError(null);
  }, []);

  const canSubmit = inputText.trim().length >= 20;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{
        maxWidth: 700,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* ═══════════ HEADER ═══════════════════════════ */}
      <motion.div variants={itemVariants}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 6,
          }}
        >
          <Sparkles size={13} style={{ color: C.orange }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: C.orange,
            }}
          >
            Smart Content Ingestion
          </span>
        </div>
        <h1
          style={{
            fontSize: "clamp(22px, 4vw, 32px)",
            fontWeight: 800,
            margin: 0,
            color: C.black,
          }}
        >
          Create a Study Session
        </h1>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 14,
            lineHeight: 1.55,
            color: "rgba(10,10,10,0.55)",
            maxWidth: 540,
          }}
        >
          Paste your notes, upload PDFs, or enter a URL — Gemini AI will extract
          key concepts and build a personalised, adaptive study module.
        </p>
      </motion.div>

      {/* ═══════════ STAGE TRANSITIONS ════════════════ */}
      <AnimatePresence mode="wait">
        {/* ── UPLOAD STAGE ────────────────────────────── */}
        {stage === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
            transition={{ duration: 0.4 }}
            style={{ display: "flex", flexDirection: "column", gap: 20 }}
          >
            {/* Error banner (if returning from failed fetch) */}
            <AnimatePresence>
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 16px",
                    borderRadius: 16,
                    background: "rgba(255,82,82,0.1)",
                    border: "1px solid rgba(255,82,82,0.2)",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#FF6B6B",
                  }}
                >
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  {apiError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Textarea for pasting notes */}
            <motion.div variants={itemVariants}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "rgba(10,10,10,0.45)",
                  marginBottom: 8,
                }}
              >
                <FileText size={12} />
                Paste Your Notes
              </label>
              <div
                style={{
                  borderRadius: 20,
                  background: "rgba(255,255,255,0.5)",
                  border: `1.5px solid ${
                    canSubmit
                      ? "rgba(255,77,0,0.25)"
                      : "rgba(10,10,10,0.08)"
                  }`,
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  overflow: "hidden",
                  transition: "border-color 0.3s",
                }}
              >
                <textarea
                  placeholder="Paste your lecture notes, textbook excerpts, or study material here…"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  rows={7}
                  style={{
                    width: "100%",
                    padding: "18px 20px",
                    border: "none",
                    background: "transparent",
                    fontSize: 13,
                    fontWeight: 500,
                    color: C.black,
                    outline: "none",
                    fontFamily: "'Inter', system-ui, sans-serif",
                    resize: "vertical",
                    lineHeight: 1.7,
                    minHeight: 160,
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 16px",
                    borderTop: "1px solid rgba(10,10,10,0.06)",
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      color: canSubmit
                        ? "rgba(10,10,10,0.35)"
                        : "rgba(220,38,38,0.7)",
                    }}
                  >
                    {inputText.trim().length < 20
                      ? `${20 - inputText.trim().length} more characters needed`
                      : `${inputText.trim().length} characters`}
                  </span>
                  <motion.button
                    onClick={handleTextSubmit}
                    disabled={!canSubmit}
                    whileHover={canSubmit ? { scale: 1.03 } : {}}
                    whileTap={canSubmit ? { scale: 0.97 } : {}}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 20px",
                      borderRadius: 12,
                      border: "none",
                      background: canSubmit
                        ? C.orange
                        : "rgba(10,10,10,0.06)",
                      color: canSubmit ? "white" : "rgba(10,10,10,0.25)",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: canSubmit ? "pointer" : "default",
                      fontFamily: "'Inter', system-ui, sans-serif",
                      boxShadow: canSubmit
                        ? "0 4px 14px rgba(255,77,0,0.25)"
                        : "none",
                      transition: "all 0.3s",
                    }}
                  >
                    <Sparkles size={14} />
                    Generate Study Session
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Divider — "or paste a URL" */}
            <motion.div
              variants={itemVariants}
              style={{ display: "flex", alignItems: "center", gap: 16 }}
            >
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(10,10,10,0.08)",
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "rgba(10,10,10,0.25)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                or paste a URL
              </span>
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(10,10,10,0.08)",
                }}
              />
            </motion.div>

            {/* URL input */}
            <motion.div variants={itemVariants}>
              <div style={{ display: "flex", gap: 8 }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0 16px",
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.5)",
                    border: "1px solid rgba(10,10,10,0.08)",
                    backdropFilter: "blur(12px)",
                    WebkitBackdropFilter: "blur(12px)",
                  }}
                >
                  <Globe
                    size={15}
                    style={{
                      color: "rgba(10,10,10,0.3)",
                      flexShrink: 0,
                    }}
                  />
                  <input
                    type="url"
                    placeholder="YouTube link, article URL, or webpage…"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUrlSubmit()}
                    style={{
                      flex: 1,
                      padding: "13px 0",
                      border: "none",
                      background: "transparent",
                      fontSize: 13,
                      fontWeight: 500,
                      color: C.black,
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
                <motion.button
                  onClick={handleUrlSubmit}
                  whileHover={{
                    scale: 1.04,
                    boxShadow: "0 4px 18px rgba(255,77,0,0.3)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{
                    type: "spring" as const,
                    stiffness: 400,
                    damping: 22,
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    border: "none",
                    background: url.trim()
                      ? C.orange
                      : "rgba(10,10,10,0.08)",
                    cursor: url.trim() ? "pointer" : "default",
                    transition: "background 0.2s",
                  }}
                >
                  <ArrowRight
                    size={18}
                    style={{
                      color: url.trim() ? "white" : "rgba(10,10,10,0.25)",
                    }}
                  />
                </motion.button>
              </div>
            </motion.div>

            {/* Divider — "or upload files" */}
            <motion.div
              variants={itemVariants}
              style={{ display: "flex", alignItems: "center", gap: 16 }}
            >
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(10,10,10,0.08)",
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "rgba(10,10,10,0.25)",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                }}
              >
                or upload files
              </span>
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(10,10,10,0.08)",
                }}
              />
            </motion.div>

            {/* Upload zone */}
            <motion.div variants={itemVariants}>
              <UploadZone onFilesAccepted={handleFilesAccepted} />
            </motion.div>
          </motion.div>
        )}

        {/* ── PROCESSING STAGE ───────────────────────── */}
        {stage === "processing" && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
            transition={{ duration: 0.4 }}
          >
            <ProcessingSequence
              sourceLabel={sourceLabel}
              apiDone={apiDone}
              onReady={handleReady}
            />
          </motion.div>
        )}

        {/* ── COMPLETE STAGE ─────────────────────────── */}
        {stage === "complete" && module && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.25 } }}
            transition={{ duration: 0.4 }}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <StudyModuleCard module={module} />

            {/* Reset */}
            <motion.button
              onClick={handleReset}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              style={{
                alignSelf: "center",
                background: "none",
                border: "none",
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(10,10,10,0.35)",
                cursor: "pointer",
                padding: "8px 16px",
              }}
            >
              ← Upload different materials
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
