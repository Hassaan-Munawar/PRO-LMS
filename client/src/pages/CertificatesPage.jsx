import {
  Award,
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  Printer,
  Search,
  ShieldCheck,
  X
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useCertificates, useVerifyCertificate } from "../hooks/useLearning";
import { useAuthStore } from "../store/authStore";

function DiplomaModal({ certificate, onClose }) {
  const [copied, setCopied] = useState(false);

  function copyCode() {
    navigator.clipboard.writeText(certificate.certificateNumber);
    setCopied(true);
    toast.success("Certificate number copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-xl bg-card border border-border shadow-2xl p-6 sm:p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Close diploma view"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-foreground">Verified Credential</p>
              <p className="text-xs text-muted-foreground">Issued by PROLMS Certification Authority</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={copyCode}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-semibold hover:bg-muted"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied ID" : "Copy ID"}
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Printable Certificate Frame */}
        <div id="diploma-document" className="mt-6 rounded-lg border-4 border-double border-amber-600/40 bg-gradient-to-br from-amber-500/5 via-background to-emerald-500/5 p-8 sm:p-12 text-center relative overflow-hidden">
          {/* Decorative Corner Ornaments */}
          <div className="absolute top-2 left-2 text-amber-500/30 text-2xl font-serif">❖</div>
          <div className="absolute top-2 right-2 text-amber-500/30 text-2xl font-serif">❖</div>
          <div className="absolute bottom-2 left-2 text-amber-500/30 text-2xl font-serif">❖</div>
          <div className="absolute bottom-2 right-2 text-amber-500/30 text-2xl font-serif">❖</div>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 mb-4 shadow-sm border border-amber-500/20">
            <Award className="h-8 w-8" />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">
            PROLMS ACADEMY OF TECHNOLOGY &amp; LEADERSHIP
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
            CERTIFICATE OF COMPLETION
          </h2>

          <p className="mt-6 text-xs text-muted-foreground uppercase tracking-widest">
            This credential is proudly awarded to
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-serif font-bold text-foreground border-b-2 border-primary/30 pb-2 inline-block max-w-xl">
            {certificate.metadata?.studentName || "Distinguished Student"}
          </h3>

          <p className="mt-4 text-xs text-muted-foreground uppercase tracking-widest">
            for successfully mastering and completing all curriculum requirements for
          </p>
          <h4 className="mt-2 text-xl sm:text-2xl font-semibold text-primary">
            {certificate.metadata?.courseTitle || certificate.course?.title || "Course"}
          </h4>

          {/* Footer Credentials */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-border/80 text-left items-end">
            <div>
              <p className="font-serif italic text-sm text-foreground">
                {certificate.metadata?.instructorName || "PROLMS Instructor"}
              </p>
              <div className="h-px bg-foreground/40 mt-1 mb-1" />
              <p className="text-[10px] uppercase font-semibold text-muted-foreground">Certified Instructor</p>
            </div>

            <div className="hidden sm:flex flex-col items-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="text-[10px] uppercase font-semibold text-muted-foreground mt-1">Official Seal</p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-foreground">
                {new Date(certificate.issuedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric"
                })}
              </p>
              <div className="h-px bg-foreground/40 mt-1 mb-1" />
              <p className="text-[10px] font-mono text-muted-foreground">{certificate.certificateNumber}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CertificateCard({ certificate, onOpenModal }) {
  return (
    <article className="grid gap-4 rounded-lg border border-border bg-card p-5 shadow-sm transition hover:border-primary/50 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">Certificate of completion</p>
          <h2 className="mt-2 text-lg font-semibold">{certificate.metadata?.courseTitle || certificate.course?.title || "Course"}</h2>
        </div>
        <Award className="h-7 w-7 text-primary shrink-0" />
      </div>

      <div className="grid gap-2 text-sm text-muted-foreground">
        <p>Presented to <span className="font-medium text-foreground">{certificate.metadata?.studentName}</span></p>
        <p>Instructor: {certificate.metadata?.instructorName || "PROLMS Instructor"}</p>
        <p className="inline-flex items-center gap-2">
          <CalendarDays className="h-4 w-4" /> Issued {new Date(certificate.issuedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <code className="text-xs text-muted-foreground">{certificate.certificateNumber}</code>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${certificate.status === "active" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600"}`}>
            <BadgeCheck className="h-4 w-4" />{certificate.status}
          </span>
          <button
            onClick={() => onOpenModal(certificate)}
            className="inline-flex h-7 items-center gap-1 rounded bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/20 transition"
          >
            <Printer className="h-3 w-3" /> View Diploma
          </button>
        </div>
      </div>
    </article>
  );
}

export function CertificatesPage() {
  const user = useAuthStore((state) => state.user);
  const certificatesQuery = useCertificates();
  const verifyCertificate = useVerifyCertificate();
  const [number, setNumber] = useState("");
  const [selectedDiploma, setSelectedDiploma] = useState(null);
  const certificates = certificatesQuery.data?.certificates || [];

  function submit(event) {
    event.preventDefault();
    if (number.trim()) verifyCertificate.mutate(number.trim());
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px] lg:px-8">
      {selectedDiploma ? (
        <DiplomaModal certificate={selectedDiploma} onClose={() => setSelectedDiploma(null)} />
      ) : null}

      <section className="grid gap-4">
        <div>
          <p className="text-sm font-medium text-primary">Achievement</p>
          <h1 className="mt-1 text-2xl font-semibold">Certificates</h1>
        </div>

        {user ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">My certificates</h2>
              <span className="text-sm text-muted-foreground">{certificates.length} issued</span>
            </div>

            {certificatesQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading certificates...</p> : null}
            {certificatesQuery.isError ? <p className="text-sm font-medium text-red-600">{certificatesQuery.error.message}</p> : null}

            {!certificatesQuery.isLoading && certificates.length === 0 ? (
              <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
                <h2 className="font-semibold">No certificates yet</h2>
                <p className="mt-2 text-sm text-muted-foreground">Complete a course, then issue its certificate from your student dashboard.</p>
                <Link to="/student" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">Go to dashboard</Link>
              </section>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {certificates.map((certificate) => (
                <CertificateCard
                  key={certificate._id}
                  certificate={certificate}
                  onOpenModal={setSelectedDiploma}
                />
              ))}
            </div>
          </>
        ) : (
          <section className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">Sign in to see your certificates</h2>
            <p className="mt-2 text-sm text-muted-foreground">You can still verify any certificate using its public certificate number.</p>
            <Link to="/login" className="mt-4 inline-flex text-sm font-medium text-primary hover:underline">Sign in</Link>
          </section>
        )}
      </section>

      <aside className="h-fit rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Verify a certificate</h2>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Enter a certificate number to confirm its issue details.</p>
        <form className="mt-4 grid gap-3" onSubmit={submit}>
          <input
            className="h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2 font-mono"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            placeholder="PROLMS-..."
          />
          <button
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
            disabled={!number.trim() || verifyCertificate.isPending}
          >
            Verify certificate
          </button>
        </form>

        {verifyCertificate.data ? (
          <div className="mt-4 rounded-md border border-border bg-background p-3 text-sm grid gap-2">
            <div className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
              <BadgeCheck className="h-4 w-4" /> Certificate found &amp; valid
            </div>
            <p className="text-foreground">
              <strong>{verifyCertificate.data.metadata?.studentName}</strong> completed <strong>{verifyCertificate.data.metadata?.courseTitle}</strong>.
            </p>
            <p className="text-xs text-muted-foreground">
              Issued {new Date(verifyCertificate.data.issuedAt).toLocaleDateString()} · Status: {verifyCertificate.data.status}
            </p>
            <button
              onClick={() => setSelectedDiploma(verifyCertificate.data)}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Printer className="h-3.5 w-3.5" /> View official diploma
            </button>
          </div>
        ) : null}
      </aside>
    </main>
  );
}
