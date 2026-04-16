"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import { useState } from "react";

import type { OpinionField } from "@/data/homepage";
import { useRichTextEditor } from "@/hooks/useRichTextEditor";

type OpinionContent = {
  readonly highlight: string;
  readonly title: string;
  readonly description: string;
  readonly fields: ReadonlyArray<OpinionField>;
  readonly richTextLabel: string;
  readonly richTextPlaceholder: string;
  readonly formattingLabel: string;
  readonly submitLabel: string;
};

interface OpinionSectionProps {
  readonly content: OpinionContent;
}

type ToolbarCommand = "bold" | "italic" | "underline" | "insertUnorderedList" | "insertOrderedList";

interface ToolbarItem {
  readonly command: ToolbarCommand;
  readonly label: string;
  readonly shortLabel: string;
}

const toolbarItems: ReadonlyArray<ToolbarItem> = [
  { command: "bold", label: "Negrita", shortLabel: "B" },
  { command: "italic", label: "Cursiva", shortLabel: "I" },
  { command: "underline", label: "Subrayado", shortLabel: "U" },
  { command: "insertUnorderedList", label: "Lista", shortLabel: "•" },
  { command: "insertOrderedList", label: "Lista numerada", shortLabel: "1." },
];

type SubmitStatus =
  | {
      readonly tone: "idle";
      readonly message: "";
    }
  | {
      readonly tone: "success" | "error";
      readonly message: string;
    };

type FieldName = OpinionField["name"] | "message";

type FieldErrors = Partial<Record<FieldName, string>>;

const namePattern = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,80}$/;
const documentPattern = /^(?:[VEJPGvejpg]-?)?\d{5,12}$/;
const phonePattern = /^\+?[0-9()\-\s]{7,20}$/;

function normalizeInput(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function getPlainMessage(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|blockquote|h[1-6])>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function validateForm(payload: {
  readonly name: string;
  readonly lastName: string;
  readonly documentId: string;
  readonly phone: string;
  readonly organization: string;
  readonly message: string;
}) {
  const errors: FieldErrors = {};
  const plainMessage = getPlainMessage(payload.message);

  if (!namePattern.test(payload.name)) {
    errors.name = "Ingresa un nombre valido, usando solo letras y al menos 2 caracteres.";
  }

  if (!namePattern.test(payload.lastName)) {
    errors.lastName = "Ingresa un apellido valido, usando solo letras y al menos 2 caracteres.";
  }

  if (!documentPattern.test(payload.documentId)) {
    errors.documentId = "Ingresa una cedula valida. Ejemplo: V-12345678.";
  }

  if (!phonePattern.test(payload.phone)) {
    errors.phone = "Ingresa un telefono valido con al menos 7 digitos.";
  }

  if (payload.organization.length > 0 && payload.organization.length < 3) {
    errors.organization = "Indica una organizacion o colectivo con al menos 3 caracteres.";
  }

  if (plainMessage.length < 20) {
    errors.message = "Escribe un comentario mas completo, de al menos 20 caracteres.";
  }

  return errors;
}

export function OpinionSection({ content }: OpinionSectionProps) {
  const { applyCommand, editorRef, handleInput, reset, value } = useRichTextEditor("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>({ tone: "idle", message: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const isSuccess = status.tone === "success";

  const handleFieldChange = (fieldName: FieldName) => {
    setFieldErrors((currentErrors) => {
      if (!currentErrors[fieldName]) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[fieldName];
      return nextErrors;
    });

    if (status.tone !== "idle") {
      setStatus({ tone: "idle", message: "" });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: normalizeInput(formData.get("name")),
      lastName: normalizeInput(formData.get("lastName")),
      documentId: normalizeInput(formData.get("documentId")),
      phone: normalizeInput(formData.get("phone")),
      organization: normalizeInput(formData.get("organization")),
      message: normalizeInput(formData.get("message")),
      website: normalizeInput(formData.get("website")),
    };

    const errors = validateForm(payload);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus({ tone: "error", message: "Revisa los campos marcados antes de enviar tu comentario." });
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setStatus({ tone: "idle", message: "" });

    try {
      const response = await fetch("/api/opinion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message ?? "No se pudo enviar el comentario.");
      }

      form.reset();
      reset();
      setStatus({ tone: "success", message: result.message ?? "Tu comentario fue enviado correctamente. Gracias por participar." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo enviar el comentario.";
      setStatus({ tone: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="opinion-section" id="participar">
      <div className="opinion-section__inner shell">
        <aside className="highlight-banner highlight-banner--floating">
          <div className="highlight-banner__scene" aria-hidden="true">
            <div className="highlight-banner__tree" />
          </div>
          <p>{content.highlight}</p>
        </aside>

        <div className="section-heading section-heading--compact">
          <h2>{content.title}</h2>
          <p>{content.description}</p>
        </div>

        <div className={`opinion-form${isSuccess ? " opinion-form--success" : ""}`}>
          {isSuccess ? (
            <div className="opinion-success" role="status" aria-live="polite">
              <div className="opinion-success__logo">
                <Image alt="Logo de la Asamblea Nacional" fill sizes="144px" src="/IMG_2690.png" />
              </div>
              <div className="opinion-success__copy">
                <h3>Gracias por tu aporte</h3>
                <p>Tu opinion es muy valiosa para nosotros.</p>
              </div>
            </div>
          ) : (
            <form aria-busy={isSubmitting} noValidate onSubmit={handleSubmit}>
              <div className="opinion-form__grid">
                {content.fields.map((field) => (
                  <label
                    className={`opinion-form__field${field.name === "organization" ? " opinion-form__field--span-2" : ""}${fieldErrors[field.name] ? " opinion-form__field--invalid" : ""}`}
                    key={field.name}
                  >
                    <span>{field.label}</span>
                    <input
                      aria-describedby={fieldErrors[field.name] ? `${field.name}-error` : undefined}
                      aria-invalid={fieldErrors[field.name] ? "true" : "false"}
                      autoComplete={field.name === "phone" ? "tel" : field.type === "text" ? "name" : undefined}
                      maxLength={field.name === "organization" ? 120 : 80}
                      name={field.name}
                      onChange={() => handleFieldChange(field.name)}
                      placeholder={field.placeholder}
                      required={field.name !== "organization"}
                      type={field.type ?? "text"}
                    />
                    {fieldErrors[field.name] ? (
                      <small className="opinion-form__error" id={`${field.name}-error`}>
                        {fieldErrors[field.name]}
                      </small>
                    ) : null}
                  </label>
                ))}
              </div>

              <div aria-hidden="true" className="opinion-form__honeypot">
                <label className="opinion-form__field" htmlFor="website-field">
                  <span>Sitio web</span>
                  <input autoComplete="off" id="website-field" name="website" tabIndex={-1} type="text" />
                </label>
              </div>

              <div className={`opinion-form__field opinion-form__field--full${fieldErrors.message ? " opinion-form__field--invalid" : ""}`}>
                <span>{content.richTextLabel}</span>
                <div className="opinion-editor">
                  <div className="opinion-editor__toolbar" aria-label={content.formattingLabel} role="toolbar">
                    {toolbarItems.map((item) => (
                      <button
                        className="opinion-editor__tool"
                        key={item.command}
                        onMouseDown={(event) => {
                          event.preventDefault();
                        }}
                        onClick={() => applyCommand(item.command)}
                        title={item.label}
                        type="button"
                      >
                        {item.shortLabel}
                      </button>
                    ))}
                  </div>

                  <div
                    aria-describedby={fieldErrors.message ? "message-error" : undefined}
                    aria-invalid={fieldErrors.message ? "true" : "false"}
                    className="opinion-editor__surface"
                    contentEditable
                    data-placeholder={content.richTextPlaceholder}
                    onInput={() => {
                      handleInput();
                      handleFieldChange("message");
                    }}
                    ref={editorRef}
                    role="textbox"
                    suppressContentEditableWarning
                  />
                  <input name="message" type="hidden" value={value} />
                </div>
                {fieldErrors.message ? (
                  <small className="opinion-form__error" id="message-error">
                    {fieldErrors.message}
                  </small>
                ) : null}
              </div>

              <button className="button button--primary" disabled={isSubmitting} type="submit">
                {isSubmitting ? (
                  <span className="button__content">
                    <span aria-hidden="true" className="button__spinner" />
                    Enviando correo...
                  </span>
                ) : (
                  content.submitLabel
                )}
              </button>

              {status.tone === "error" ? (
                <p aria-live="polite" className="opinion-form__status opinion-form__status--error" role="alert">
                  {status.message}
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}