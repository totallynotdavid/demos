import { createHash, timingSafeEqual } from "node:crypto";
import { join } from "node:path";

import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";

import { aFila, creditosAbiertos, estimarCuota } from "./book.ts";
import { escribirFilas, leerMensajes } from "./csv.ts";
import type { Manejador } from "./handle.ts";
import { aCentavos, formatoMonto } from "./money.ts";
import { NO_PUDE, textoCuota, textoResumen } from "./reply.ts";
import type { Store } from "./store.ts";
import { AUDIO_MAXIMO, extensionDe, tipoBase } from "./transcribe.ts";

export interface AppDeps {
  manejador: Manejador;
  store: Store;
  /** Without a token, /api/semana refuses every request. */
  adminToken?: string | undefined;
  log?: { error: (obj: unknown, msg: string) => void } | undefined;
}

/** Room for the other fields and boundaries around a 25 MB file. */
const MARGEN_MULTIPART = 1024 * 1024;

function digest(valor: string): Buffer {
  return createHash("sha256").update(valor).digest();
}

function esAdmin(
  cabecera: string | undefined,
  token: string | undefined,
): boolean {
  if (!token || !cabecera?.startsWith("Bearer ")) return false;
  return timingSafeEqual(digest(cabecera.slice(7)), digest(token));
}

function idDeParametro(valor: string): number | null {
  if (!/^\d+$/.test(valor)) return null;
  const id = Number(valor);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

const MensajeDeTexto = z.object({
  texto: z.string().refine((texto) => texto.trim() !== ""),
  // An unusable id is ignored, not rejected: the message is still booked.
  id: z.string().min(1).optional().catch(undefined),
});

const MAXIMO = 1_000_000;
const SIN_CAMBIOS = "Indique la cantidad o el monto";
const CANTIDAD_INVALIDA = "La cantidad debe ser un número mayor que cero";
const MONTO_INVALIDO = "El monto debe ser soles positivos, por ejemplo 12.50";

const numeroEnRango = (error: string) =>
  z.number(error).positive(error).max(MAXIMO, error);

const Correccion = z
  .object(
    {
      cantidad: numeroEnRango(CANTIDAD_INVALIDA).optional(),
      monto: z
        .string(MONTO_INVALIDO)
        .regex(/^\d+(?:\.\d{1,2})?$/, MONTO_INVALIDO)
        .transform(Number)
        .pipe(numeroEnRango(MONTO_INVALIDO))
        .transform(aCentavos)
        .optional(),
    },
    SIN_CAMBIOS,
  )
  .refine(
    (c) => c.cantidad !== undefined || c.monto !== undefined,
    SIN_CAMBIOS,
  );

const PAGINA = join(import.meta.dirname, "..", "public");

export function crearApp(deps: AppDeps): Hono {
  const app = new Hono();

  app.onError((error, c) => {
    deps.log?.error(error, "error no controlado");
    return c.json({ error: NO_PUDE }, 500);
  });

  // Counts bytes as they arrive, so an oversized upload is cut off before it is
  // buffered, with or without a Content-Length header.
  const limite = bodyLimit({
    maxSize: AUDIO_MAXIMO + MARGEN_MULTIPART,
    onError: (c) => c.json({ error: "El audio es muy largo" }, 413),
  });

  app.post("/api/mensaje", limite, async (c) => {
    const tipo = tipoBase(c.req.header("content-type") ?? "");
    if (tipo === "multipart/form-data") {
      const form = await c.req.parseBody().catch(() => null);
      const audio = form?.audio;
      if (!(audio instanceof File)) {
        return c.json({ error: "Falta el archivo 'audio'" }, 400);
      }
      if (audio.size > AUDIO_MAXIMO) {
        return c.json({ error: "El audio es muy largo" }, 413);
      }
      if (!extensionDe(audio.type)) {
        return c.json(
          {
            error: `Formato de audio no soportado: ${audio.type || "desconocido"}`,
          },
          415,
        );
      }
      const id =
        typeof form?.id === "string" && form.id !== "" ? form.id : undefined;
      const bytes = new Uint8Array(await audio.arrayBuffer());
      return c.json(
        await deps.manejador.handle({ id, audio: { bytes, mime: audio.type } }),
      );
    }
    const cuerpo = MensajeDeTexto.safeParse(
      await c.req.json().catch(() => null),
    );
    if (!cuerpo.success) return c.json({ error: "Falta 'texto'" }, 400);
    return c.json(await deps.manejador.handle(cuerpo.data));
  });

  app.post("/api/semana", async (c) => {
    if (!esAdmin(c.req.header("authorization"), deps.adminToken)) {
      return c.json({ error: "No autorizado" }, 401);
    }
    let mensajes: ReturnType<typeof leerMensajes>;
    try {
      mensajes = leerMensajes(await c.req.text());
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : "CSV inválido" },
        400,
      );
    }
    const filas = await deps.manejador.semana(mensajes);
    return c.body(escribirFilas(filas), 200, {
      "content-type": "text/csv; charset=utf-8",
    });
  });

  app.get("/api/movimientos", (c) => c.json(deps.store.movimientos()));

  app.patch("/api/movimientos/:id", async (c) => {
    const id = idDeParametro(c.req.param("id"));
    if (id === null) return c.json({ error: "El id no es válido" }, 400);
    const cuerpo = Correccion.safeParse(await c.req.json().catch(() => null));
    if (!cuerpo.success) {
      return c.json({ error: cuerpo.error.issues[0]?.message }, 400);
    }
    const { cantidad, monto: centavos } = cuerpo.data;
    const existe = deps.store.transaccion(() =>
      deps.store.actualizarMovimiento(id, { cantidad, centavos }),
    );
    if (!existe) return c.json({ error: "No encontré ese movimiento" }, 404);
    return c.json({
      movimiento: deps.store.movimientos().find((x) => x.id === id),
    });
  });

  app.delete("/api/movimientos/:id", (c) => {
    const id = idDeParametro(c.req.param("id"));
    if (id === null) return c.json({ error: "El id no es válido" }, 400);
    const resultado = deps.store.transaccion(() =>
      deps.store.borrarMovimiento(id),
    );
    if (!resultado) return c.json({ error: "No encontré ese movimiento" }, 404);
    return c.json({
      borrado: true,
      cobro_borrado: resultado.cobroBorrado,
      mensaje: resultado.cobroBorrado
        ? "También borré el cobro que pagaba este fiado."
        : "Movimiento borrado.",
    });
  });

  app.delete("/api/movimientos", (c) => {
    deps.store.reiniciar();
    return c.json({ borrado: true });
  });

  app.get("/api/resumen", (c) => {
    const txs = deps.store.transacciones();
    const e = estimarCuota(txs);
    const fiados = creditosAbiertos(txs).reduce((s, x) => s + x.restante, 0);
    return c.json({
      texto: textoResumen(e, e.pendientes, fiados),
      ventas: formatoMonto(e.ventas),
      cobros_fiado: formatoMonto(e.cobros),
      gastos: formatoMonto(e.gastos),
      flujo_semanal: formatoMonto(e.flujo),
      fiado_abierto: formatoMonto(fiados),
      pendientes: e.pendientes.map(aFila),
      estimacion: {
        flujo_mensual: formatoMonto(e.mensual),
        cuota: e.cuota === null ? null : formatoMonto(e.cuota),
        explicacion: textoCuota(e),
      },
    });
  });

  app.use("*", serveStatic({ root: PAGINA }));

  return app;
}
