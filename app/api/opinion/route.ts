import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

import { venezuelaStates } from "@/data/venezuelaStates";

export const runtime = "nodejs";

type OpinionPayload = {
  readonly name?: string;
  readonly lastName?: string;
  readonly documentId?: string;
  readonly phone?: string;
  readonly state?: string;
  readonly organization?: string;
  readonly message?: string;
  readonly website?: string;
};

type OpinionData = {
  readonly name: string;
  readonly lastName: string;
  readonly documentId: string;
  readonly phone: string;
  readonly state: string;
  readonly organization: string;
  readonly message: string;
  readonly website: string;
};

const MAX_FIELD_LENGTH = 160;
const MAX_MESSAGE_LENGTH = 8_000;
const namePattern = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,80}$/;
const documentPattern = /^(?:[VEJPGvejpg]-?)?\d{5,12}$/;
const phonePattern = /^\+?[0-9()\-\s]{7,20}$/;

function getEnvVariable(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}.`);
  }

  return value;
}

function getOptionalRecipients(name: string) {
  return (process.env[name] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function normalizeText(value: string | undefined, maxLength = MAX_FIELD_LENGTH) {
  return (value ?? "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function normalizeMessage(value: string | undefined) {
  const normalized = decodeHtmlEntities(value ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|blockquote|h[1-6])>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return normalized.slice(0, MAX_MESSAGE_LENGTH);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validatePayload(payload: OpinionPayload) {
  const opinion = {
    name: normalizeText(payload.name),
    lastName: normalizeText(payload.lastName),
    documentId: normalizeText(payload.documentId),
    phone: normalizeText(payload.phone),
    state: normalizeText(payload.state),
    organization: normalizeText(payload.organization),
    message: normalizeMessage(payload.message),
    website: normalizeText(payload.website),
  };

  if (opinion.website) {
    return {
      ok: true,
      honeypot: true,
      opinion,
    } as const;
  }

  if (!opinion.name || !opinion.lastName || !opinion.documentId || !opinion.phone || !opinion.state || !opinion.message) {
    return {
      ok: false,
      message: "Completa todos los campos antes de enviar tu comentario.",
    } as const;
  }

  if (!namePattern.test(opinion.name)) {
    return {
      ok: false,
      message: "Ingresa un nombre valido antes de enviar el comentario.",
    } as const;
  }

  if (!namePattern.test(opinion.lastName)) {
    return {
      ok: false,
      message: "Ingresa un apellido valido antes de enviar el comentario.",
    } as const;
  }

  if (!documentPattern.test(opinion.documentId)) {
    return {
      ok: false,
      message: "Ingresa una cedula valida. Ejemplo: V-12345678.",
    } as const;
  }

  if (!phonePattern.test(opinion.phone)) {
    return {
      ok: false,
      message: "Ingresa un telefono valido antes de enviar el comentario.",
    } as const;
  }

  if (!venezuelaStates.includes(opinion.state as (typeof venezuelaStates)[number])) {
    return {
      ok: false,
      message: "Selecciona un estado valido antes de enviar el comentario.",
    } as const;
  }

  if (opinion.organization.length > 0 && opinion.organization.length < 3) {
    return {
      ok: false,
      message: "Indica una organizacion o colectivo valido antes de enviar el comentario.",
    } as const;
  }

  if (opinion.message.length < 20) {
    return {
      ok: false,
      message: "Escribe un comentario mas completo, de al menos 20 caracteres.",
    } as const;
  }

  return {
    ok: true,
    honeypot: false,
    opinion,
  } as const;
}

function buildMailContent(opinion: OpinionData) {
  const fullName = `${opinion.name} ${opinion.lastName}`.trim();
  const escapedMessage = escapeHtml(opinion.message).replace(/\n/g, "<br />");
  const submittedAt = new Date().toLocaleString("es-VE", { timeZone: "America/Caracas" });

  return {
    subject: `Nuevo comentario sobre la ley - ${fullName}`,
    text: [
      "Se recibio un nuevo comentario desde el formulario web.",
      "",
      `Fecha: ${submittedAt}`,
      `Nombre: ${fullName}`,
      `Cedula: ${opinion.documentId}`,
      `Telefono: ${opinion.phone}`,
      `Estado: ${opinion.state}`,
      `Organizacion: ${opinion.organization}`,
      "",
      "Comentario:",
      opinion.message,
    ].join("\n"),
    html: `
      <div style="font-family: Georgia, serif; line-height: 1.6; color: #1f2937;">
        <h2 style="margin-bottom: 16px; color: #204533;">Nuevo comentario sobre la ley</h2>
        <p style="margin: 0 0 16px;"><strong>Fecha:</strong> ${escapeHtml(submittedAt)}</p>
        <p style="margin: 0 0 8px;"><strong>Nombre:</strong> ${escapeHtml(fullName)}</p>
        <p style="margin: 0 0 8px;"><strong>Cedula:</strong> ${escapeHtml(opinion.documentId)}</p>
        <p style="margin: 0 0 8px;"><strong>Telefono:</strong> ${escapeHtml(opinion.phone)}</p>
        <p style="margin: 0 0 8px;"><strong>Estado:</strong> ${escapeHtml(opinion.state)}</p>
        <p style="margin: 0 0 20px;"><strong>Organizacion:</strong> ${escapeHtml(opinion.organization)}</p>
        <div style="padding: 18px; border-radius: 14px; background: #f4f8f1; border: 1px solid #d7e5ce;">
          <p style="margin: 0 0 12px;"><strong>Comentario:</strong></p>
          <p style="margin: 0; white-space: normal;">${escapedMessage}</p>
        </div>
      </div>
    `,
  };
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as OpinionPayload;
    const validation = validatePayload(payload);

    if (!validation.ok) {
      return NextResponse.json({ message: validation.message }, { status: 400 });
    }

    if (validation.honeypot) {
      return NextResponse.json({ message: "Comentario enviado correctamente." });
    }

    const smtpHost = getEnvVariable("SMTP_HOST");
    const smtpPort = Number.parseInt(getEnvVariable("SMTP_PORT"), 10);
    const smtpUser = getEnvVariable("SMTP_USER");
    const smtpPass = getEnvVariable("SMTP_PASS");
    const smtpFrom = getEnvVariable("SMTP_FROM");
    const smtpTo = getEnvVariable("SMTP_TO");
    const smtpCc = getOptionalRecipients("SMTP_CC");

    if (Number.isNaN(smtpPort)) {
      throw new Error("SMTP_PORT debe ser un numero valido.");
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort !== 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailContent = buildMailContent(validation.opinion);

    await transporter.sendMail({
      from: smtpFrom,
      to: smtpTo,
      cc: smtpCc.length > 0 ? smtpCc : undefined,
      subject: mailContent.subject,
      text: mailContent.text,
      html: mailContent.html,
    });

    return NextResponse.json({ message: "Tu comentario fue enviado correctamente. Gracias por participar." });
  } catch (error) {
    console.error("Error al enviar el comentario", error);

    return NextResponse.json(
      {
        message: "No se pudo enviar el comentario en este momento. Verifica la configuracion del correo e intenta nuevamente.",
      },
      { status: 500 },
    );
  }
}