"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";

import type { OpinionField } from "@/data/homepage";
import { venezuelaStates } from "@/data/venezuelaStates";
import { useRichTextEditor } from "@/hooks/useRichTextEditor";

type OpinionContent = {
  readonly highlight: string;
  readonly title: string;
  readonly description: string;
  readonly fields: ReadonlyArray<OpinionField>;
  readonly stateLabel: string;
  readonly statePlaceholder: string;
  readonly stateSearchPlaceholder: string;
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

type FieldName = OpinionField["name"] | "state" | "message";

type FieldErrors = Partial<Record<FieldName, string>>;

const namePattern = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,80}$/;
const documentPattern = /^(?:[VEJPGvejpg]-?)?\d{5,12}$/;
const phonePattern = /^\+?[0-9()\-\s]{7,20}$/;

function normalizeInput(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function MapPinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 21s6-5.63 6-11a6 6 0 1 0-12 0c0 5.37 6 11 6 11Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
      <circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20">
      <path d="m4.5 10 3.4 3.4 7.6-7.8" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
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
  readonly state: string;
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

  if (!venezuelaStates.includes(payload.state as (typeof venezuelaStates)[number])) {
    errors.state = "Selecciona un estado valido de la lista.";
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
  const [stateQuery, setStateQuery] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);
  const isSuccess = status.tone === "success";
  const stateFieldRef = useRef<HTMLDivElement | null>(null);
  const stateSearchInputRef = useRef<HTMLInputElement | null>(null);
  const stateInputId = useId();
  const stateListboxId = useId();

  const filteredStates = venezuelaStates.filter((state) => normalizeSearchText(state).includes(normalizeSearchText(stateQuery)));

  useEffect(() => {
    if (!isStateDropdownOpen) {
      return;
    }

    stateSearchInputRef.current?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      if (!stateFieldRef.current?.contains(event.target as Node)) {
        setIsStateDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isStateDropdownOpen]);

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
      state: normalizeInput(formData.get("state")),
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
      setSelectedState("");
      setStateQuery("");
      setIsStateDropdownOpen(false);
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

                <div
                  className={`opinion-form__field${fieldErrors.state ? " opinion-form__field--invalid" : ""}`}
                  ref={stateFieldRef}
                >
                  <span>{content.stateLabel}</span>
                  <div className={`opinion-combobox${isStateDropdownOpen ? " opinion-combobox--open" : ""}`}>
                    <input name="state" type="hidden" value={selectedState} />
                    <button
                      aria-controls={stateListboxId}
                      aria-describedby={fieldErrors.state ? `${stateInputId}-error` : undefined}
                      aria-expanded={isStateDropdownOpen}
                      aria-haspopup="listbox"
                      className="opinion-combobox__trigger"
                      onClick={() => {
                        setIsStateDropdownOpen((currentValue) => !currentValue);
                        setStateQuery("");
                        handleFieldChange("state");
                      }}
                      type="button"
                    >
                      <span className="opinion-combobox__leading" aria-hidden="true">
                        <MapPinIcon />
                      </span>
                      <span className="opinion-combobox__summary">
                        <span className="opinion-combobox__label">Estado de participación</span>
                        <span className={`opinion-combobox__value${selectedState ? "" : " opinion-combobox__value--placeholder"}`}>
                          {selectedState || content.statePlaceholder}
                        </span>
                      </span>
                      <span aria-hidden="true" className="opinion-combobox__chevron">
                        <svg viewBox="0 0 20 20">
                          <path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                        </svg>
                      </span>
                    </button>

                    {isStateDropdownOpen ? (
                      <div className="opinion-combobox__panel">
                        <div className="opinion-combobox__panel-header">
                          <div>
                            <p className="opinion-combobox__panel-title">Selecciona tu estado</p>
                            <p className="opinion-combobox__panel-meta">{filteredStates.length} opciones disponibles</p>
                          </div>
                          {stateQuery ? (
                            <button
                              className="opinion-combobox__clear"
                              onClick={() => {
                                setStateQuery("");
                                stateSearchInputRef.current?.focus();
                              }}
                              type="button"
                            >
                              Limpiar
                            </button>
                          ) : null}
                        </div>
                        <div className="opinion-combobox__search">
                          <span className="opinion-combobox__search-icon" aria-hidden="true">
                            <SearchIcon />
                          </span>
                          <input
                            autoComplete="off"
                            className="opinion-combobox__search-input"
                            onChange={(event) => setStateQuery(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                setIsStateDropdownOpen(false);
                              }
                            }}
                            placeholder={content.stateSearchPlaceholder}
                            ref={stateSearchInputRef}
                            type="text"
                            value={stateQuery}
                          />
                        </div>
                        <div aria-label={content.stateLabel} className="opinion-combobox__options" id={stateListboxId} role="listbox">
                          {filteredStates.length > 0 ? (
                            filteredStates.map((state) => (
                              <button
                                aria-selected={selectedState === state}
                                className={`opinion-combobox__option${selectedState === state ? " opinion-combobox__option--selected" : ""}`}
                                key={state}
                                onClick={() => {
                                  setSelectedState(state);
                                  setIsStateDropdownOpen(false);
                                  setStateQuery("");
                                  handleFieldChange("state");
                                }}
                                role="option"
                                type="button"
                              >
                                <span>{state}</span>
                                <span className="opinion-combobox__option-check" aria-hidden="true">
                                  {selectedState === state ? <CheckIcon /> : null}
                                </span>
                              </button>
                            ))
                          ) : (
                            <p className="opinion-combobox__empty">No se encontraron estados con esa busqueda.</p>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {fieldErrors.state ? (
                    <small className="opinion-form__error" id={`${stateInputId}-error`}>
                      {fieldErrors.state}
                    </small>
                  ) : null}
                </div>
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