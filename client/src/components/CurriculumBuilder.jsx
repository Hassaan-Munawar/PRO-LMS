import { FileText, FileVideo, Loader2, Plus, Trash2, UploadCloud } from "lucide-react";
import { useFieldArray, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useUploadMedia } from "../hooks/useMedia";

function inputClassName() {
  return "h-10 rounded-md border border-border bg-background px-3 text-sm outline-none ring-ring focus:ring-2";
}

const allowedVideoTypes = new Set(["video/mp4", "video/webm"]);

function fileTitle(filename) {
  const title = filename.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();
  return title.length >= 2 ? title : "Course resource";
}

function LessonEditor({ control, getValues, register, setValue, sectionIndex, lessonIndex, onRemove }) {
  const videoUpload = useUploadMedia();
  const resourceUpload = useUploadMedia();
  const basePath = `sections.${sectionIndex}.lessons.${lessonIndex}`;
  const video = useWatch({ control, name: `${basePath}.video` });
  const resources = useFieldArray({ control, name: `${basePath}.resources` });

  function uploadVideo(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!allowedVideoTypes.has(file.type)) {
      toast.error("Choose an MP4 or WebM video file");
      return;
    }

    if (file.size > 250 * 1024 * 1024) {
      toast.error("Lecture videos must be 250 MB or smaller");
      return;
    }

    videoUpload.mutate(
      { file, folder: "prolms/lectures" },
      {
        onSuccess(media) {
          setValue(`${basePath}.video`, {
            url: media.url,
            publicId: media.publicId,
            provider: media.provider || "external"
          });

          if (media.duration && !Number(getValues(`${basePath}.durationMinutes`))) {
            setValue(`${basePath}.durationMinutes`, Math.max(1, Math.ceil(media.duration / 60)));
          }
        }
      }
    );
  }

  function uploadResource(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Choose a PDF resource file");
      return;
    }

    if (file.size > 250 * 1024 * 1024) {
      toast.error("Course resources must be 250 MB or smaller");
      return;
    }

    resourceUpload.mutate(
      { file, folder: "prolms/resources" },
      {
        onSuccess(media) {
          resources.append({ title: fileTitle(file.name), url: media.url, type: "pdf" });
        }
      }
    );
  }

  return (
    <article className="grid gap-3 rounded-md border border-border bg-background p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold">Lesson {lessonIndex + 1}</p>
        <button type="button" onClick={onRemove} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-red-600" aria-label="Remove lesson">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-[1fr_150px]">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Lesson title<input className={inputClassName()} {...register(`${basePath}.title`)} /></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Duration (minutes)<input className={inputClassName()} type="number" min="0" step="1" {...register(`${basePath}.durationMinutes`)} /></label>
      </div>
      <label className="grid gap-1 text-xs font-medium text-muted-foreground">Lesson description<textarea className="min-h-20 rounded-md border border-border bg-card px-3 py-2 text-sm outline-none ring-ring focus:ring-2" {...register(`${basePath}.description`)} /></label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border px-3 text-sm font-medium transition hover:bg-muted">
          {videoUpload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {videoUpload.isPending ? "Uploading video..." : "Upload lecture video"}
          <input type="file" accept="video/mp4,video/webm" className="sr-only" disabled={videoUpload.isPending} onChange={uploadVideo} />
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" {...register(`${basePath}.isPreview`)} /> Preview lesson</label>
      </div>
      {video?.url ? <p className="text-xs font-medium text-primary">Lecture video attached and ready to publish.</p> : <p className="text-xs text-muted-foreground">No video attached yet. You can still create a text or resource-only lesson.</p>}
      <input type="hidden" {...register(`${basePath}.video.url`)} />
      <input type="hidden" {...register(`${basePath}.video.publicId`)} />
      <input type="hidden" {...register(`${basePath}.video.provider`)} />
      <div className="grid gap-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><p className="flex items-center gap-1.5 text-sm font-medium"><FileText className="h-4 w-4 text-primary" /> Lesson resources</p><p className="text-xs text-muted-foreground">Upload PDFs or add a link learners can open alongside this lesson.</p></div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md border border-border px-2.5 text-xs font-medium transition hover:bg-muted">
              {resourceUpload.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
              {resourceUpload.isPending ? "Uploading..." : "Upload PDF"}
              <input type="file" accept="application/pdf" className="sr-only" disabled={resourceUpload.isPending} onChange={uploadResource} />
            </label>
            <button type="button" onClick={() => resources.append({ title: "", url: "", type: "link" })} className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-muted"><Plus className="h-3.5 w-3.5" /> Add link</button>
          </div>
        </div>
        {resources.fields.map((resource, resourceIndex) => {
          const resourcePath = `${basePath}.resources.${resourceIndex}`;
          return (
            <div key={resource.id} className="grid gap-2 rounded-md border border-border p-2 md:grid-cols-[1fr_1fr_auto]">
              <label className="grid gap-1 text-xs font-medium text-muted-foreground">Title<input className={inputClassName()} {...register(`${resourcePath}.title`)} /></label>
              <label className="grid gap-1 text-xs font-medium text-muted-foreground">URL<input className={inputClassName()} type="url" {...register(`${resourcePath}.url`)} /></label>
              <div className="flex items-end"><button type="button" onClick={() => resources.remove(resourceIndex)} className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-red-600" aria-label="Remove resource"><Trash2 className="h-4 w-4" /></button></div>
              <input type="hidden" {...register(`${resourcePath}.type`)} />
            </div>
          );
        })}
      </div>
    </article>
  );
}

function SectionEditor({ control, getValues, register, setValue, sectionIndex, onRemove }) {
  const lessons = useFieldArray({ control, name: `sections.${sectionIndex}.lessons` });

  return (
    <section className="grid gap-4 rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Section {sectionIndex + 1}</h3><button type="button" onClick={onRemove} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:bg-muted hover:text-red-600"><Trash2 className="h-4 w-4" /> Remove</button></div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Section title<input className={inputClassName()} {...register(`sections.${sectionIndex}.title`)} /></label>
        <label className="grid gap-1 text-xs font-medium text-muted-foreground">Section description<input className={inputClassName()} {...register(`sections.${sectionIndex}.description`)} /></label>
      </div>
      <div className="grid gap-3">{lessons.fields.map((lesson, lessonIndex) => <LessonEditor key={lesson.id} control={control} getValues={getValues} register={register} setValue={setValue} sectionIndex={sectionIndex} lessonIndex={lessonIndex} onRemove={() => lessons.remove(lessonIndex)} />)}</div>
      <button type="button" onClick={() => lessons.append({ title: "", description: "", durationMinutes: 0, isPreview: false, video: { url: "", publicId: "", provider: "none" }, resources: [] })} className="inline-flex h-9 w-fit items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"><Plus className="h-4 w-4" /> Add lesson</button>
    </section>
  );
}

export function CurriculumBuilder({ control, getValues, register, setValue }) {
  const sections = useFieldArray({ control, name: "sections" });

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><FileVideo className="h-5 w-5 text-primary" /><div><h2 className="font-semibold">Curriculum</h2><p className="text-sm text-muted-foreground">Add lessons, then upload MP4 or WebM lectures and supporting PDFs up to 250 MB.</p></div></div><button type="button" onClick={() => sections.append({ title: "", description: "", lessons: [{ title: "", description: "", durationMinutes: 0, isPreview: false, video: { url: "", publicId: "", provider: "none" }, resources: [] }] })} className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"><Plus className="h-4 w-4" /> Add section</button></div>
      {sections.fields.length === 0 ? <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">No curriculum yet. Add a section to create lessons and attach lecture videos.</p> : null}
      <div className="grid gap-4">{sections.fields.map((section, sectionIndex) => <SectionEditor key={section.id} control={control} getValues={getValues} register={register} setValue={setValue} sectionIndex={sectionIndex} onRemove={() => sections.remove(sectionIndex)} />)}</div>
    </section>
  );
}
