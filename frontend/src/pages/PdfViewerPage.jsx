import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { api } from "../api/client";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function PdfViewerPage() {
  const { id } = useParams();

  const [meta, setMeta] = useState(null);
  const [error, setError] = useState("");
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    setPageNumber(1);
    setNumPages(null);
    api
      .get(`/notes/${id}`)
      .then(({ note, position, next, prev }) =>
        setMeta({ note, subject: note.subject, position, next, prev })
      )
      .catch((err) => setError(err.message));
  }, [id]);

  const goPrev = useCallback(() => {
    setPageNumber((p) => Math.max(1, p - 1));
  }, []);

  const goNext = useCallback(() => {
    setPageNumber((p) => (numPages ? Math.min(numPages, p + 1) : p));
  }, [numPages]);

  // Arrow-key page navigation
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  // Lock body scroll while the viewer is open, so only the PDF pane can scroll internally
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  const fileUrl = `${api.BASE_URL}/notes/${id}/view?token=${api.getToken()}`;

  async function handleDownload() {
    const blob = await api.get(`/notes/${id}/download`);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = meta?.note?.filename || "note.pdf";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-[14px] text-status-rejected">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface">
      <header className="flex shrink-0 items-center justify-between border-b border-line bg-white px-6 py-3">
        <div>
          <p className="text-[14px] font-medium text-ink">
            {meta?.note?.filename || "Loading…"}
          </p>
          {meta && (
            <p className="text-[12px] text-muted">
              {meta.subject.name} &middot; Note {meta.position.index} of{" "}
              {meta.position.total}
              {numPages ? ` · Page ${pageNumber} of ${numPages}` : ""}
            </p>
          )}
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-surface"
        >
          <Download size={14} /> Download
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center overflow-hidden">
        <div className="max-h-full overflow-auto rounded-lg bg-white shadow-card">
          <Document
            file={fileUrl}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            onLoadError={(err) => setError(err.message)}
            loading={<p className="p-10 text-[13px] text-muted">Loading PDF…</p>}
          >
            {window.innerWidth < 640 ? (
              <Page pageNumber={pageNumber} width={window.innerWidth - 32} />
            ) : (
              <Page pageNumber={pageNumber} height={Math.min(window.innerHeight - 180, 900)} />
            )}
          </Document>
        </div>
      </main>

      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-3 border-t border-line bg-white px-4 py-3 sm:gap-4 sm:px-6">
        <button
          onClick={goPrev}
          disabled={pageNumber <= 1}
          className="flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-[13px] disabled:opacity-40"
        >
          <ChevronLeft size={14} /> <span className="hidden sm:inline">Prev</span>
        </button>
        <span className="text-[13px] text-muted">
          Page {pageNumber} of {numPages || "…"}
        </span>
        <button
          onClick={goNext}
          disabled={!numPages || pageNumber >= numPages}
          className="flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-[13px] disabled:opacity-40"
        >
          Next <ChevronRight size={14} />
        </button>

        {meta?.next && (
          <Link
            to={`/notes/${meta.next._id}/view`}
            className="ml-0 max-w-[160px] truncate rounded-lg bg-brand-blue px-3 py-1.5 text-[13px] font-medium text-white sm:ml-6 sm:max-w-none"
          >
            Next: {meta.next.filename} &rarr;
          </Link>
        )}
      </footer>
    </div>
  );
}
