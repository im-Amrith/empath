"use client";

import { useRef, useState, useCallback, type DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Link2, X } from "lucide-react";
import { C } from "@/lib/constants";

export interface IngestedFile {
  name: string;
  type: string;
  size: number;
}

interface UploadZoneProps {
  onFilesAccepted: (files: IngestedFile[]) => void;
  disabled?: boolean;
}

export default function UploadZone({ onFilesAccepted, disabled }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [files, setFiles] = useState<IngestedFile[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ── Drag handlers ── */
  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!disabled) setIsDragOver(true);
    },
    [disabled],
  );

  const handleDragLeave = useCallback(() => setIsDragOver(false), []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      if (disabled) return;

      const dropped = Array.from(e.dataTransfer.files).map((f) => ({
        name: f.name,
        type: f.type || "application/octet-stream",
        size: f.size,
      }));
      if (dropped.length) {
        setFiles((prev) => [...prev, ...dropped]);
      }
    },
    [disabled],
  );

  const handleBrowse = useCallback(() => {
    if (!disabled) inputRef.current?.click();
  }, [disabled]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(e.target.files ?? []).map((f) => ({
        name: f.name,
        type: f.type || "application/octet-stream",
        size: f.size,
      }));
      if (selected.length) {
        setFiles((prev) => [...prev, ...selected]);
      }
      e.target.value = "";
    },
    [],
  );

  const removeFile = useCallback((idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleSubmit = useCallback(() => {
    if (files.length) onFilesAccepted(files);
  }, [files, onFilesAccepted]);

  /* ── Helpers ── */
  const formatSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  const borderColor = isDragOver
    ? C.orange
    : "rgba(10,10,10,0.12)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* ── Drop zone ── */}
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBrowse}
        animate={{
          scale: isDragOver ? 1.02 : 1,
          borderColor,
        }}
        transition={{ type: "spring" as const, stiffness: 300, damping: 22 }}
        style={{
          position: "relative",
          borderRadius: 24,
          border: `2px dashed ${borderColor}`,
          background: isDragOver
            ? "rgba(255,77,0,0.06)"
            : "rgba(255,255,255,0.45)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          padding: "56px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.45 : 1,
          transition: "background 0.25s ease",
          minHeight: 260,
        }}
      >
        {/* Pulsing ring */}
        <motion.div
          animate={{
            scale: isDragOver ? [1, 1.25, 1] : 1,
            opacity: isDragOver ? [0.6, 0, 0.6] : 0.15,
          }}
          transition={{ repeat: isDragOver ? Infinity : 0, duration: 1.4 }}
          style={{
            position: "absolute",
            width: 80,
            height: 80,
            borderRadius: "50%",
            border: `2px solid ${C.orange}`,
          }}
        />

        <motion.div
          animate={{ y: isDragOver ? -6 : 0 }}
          transition={{ type: "spring" as const, stiffness: 260, damping: 18 }}
        >
          <Upload
            size={32}
            style={{ color: isDragOver ? C.orange : "rgba(10,10,10,0.35)" }}
          />
        </motion.div>

        <div style={{ textAlign: "center" }}>
          <p
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: isDragOver ? C.orange : C.black,
              transition: "color 0.2s",
            }}
          >
            {isDragOver ? "Drop to upload" : "Drag & drop your study materials"}
          </p>
          <p
            style={{
              fontSize: 12,
              color: "rgba(10,10,10,0.45)",
              marginTop: 4,
            }}
          >
            PDF, DOCX, TXT, or images — up to 25 MB each
          </p>
        </div>

        <motion.span
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 18px",
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 600,
            color: C.orange,
            background: "rgba(255,77,0,0.10)",
            border: "1px solid rgba(255,77,0,0.18)",
            cursor: "pointer",
          }}
        >
          <Link2 size={13} />
          Browse files
        </motion.span>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
          onChange={handleInputChange}
          style={{ display: "none" }}
        />
      </motion.div>

      {/* ── File chips ── */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              overflow: "hidden",
            }}
          >
            {files.map((f, i) => (
              <motion.div
                key={`${f.name}-${i}`}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                layout
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 12px",
                  borderRadius: 12,
                  background: "rgba(10,10,10,0.05)",
                  border: "1px solid rgba(10,10,10,0.08)",
                  fontSize: 12,
                  color: C.black,
                }}
              >
                <FileText size={13} style={{ color: C.orange, flexShrink: 0 }} />
                <span
                  style={{
                    maxWidth: 160,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {f.name}
                </span>
                <span style={{ color: "rgba(10,10,10,0.4)", fontSize: 10 }}>
                  {formatSize(f.size)}
                </span>
                <motion.button
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(i);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 2,
                    cursor: "pointer",
                    color: "rgba(10,10,10,0.3)",
                    display: "flex",
                  }}
                >
                  <X size={12} />
                </motion.button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Submit ── */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <motion.button
              onClick={handleSubmit}
              whileHover={{
                scale: 1.02,
                boxShadow: "0 6px 28px rgba(255,77,0,0.35)",
              }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring" as const, stiffness: 400, damping: 22 }}
              style={{
                width: "100%",
                padding: "14px 24px",
                borderRadius: 16,
                border: "none",
                background: C.orange,
                color: "white",
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 4px 18px rgba(255,77,0,0.25)",
                letterSpacing: "0.01em",
              }}
            >
              Process {files.length} file{files.length > 1 ? "s" : ""} with AI
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
