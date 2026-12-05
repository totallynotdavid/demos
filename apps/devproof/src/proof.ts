/** A proof is a link that carries a solution, so that anyone can run it again. */
export type Proof = { challenge: string; name: string; code: string };

export const MAX_CODE = 20_000;
export const MAX_NAME = 80;
// Bounds what a small, hostile link can expand to. JSON escaping at worst makes
// a character six bytes.
const MAX_BYTES = 128 * 1024;

export class ProofError extends Error {}

export async function encodeProof(proof: Proof): Promise<string> {
  const { challenge, name, code } = validate(proof);
  const json = JSON.stringify({ v: 1, challenge, name, code });
  const packed = new Blob([json])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  const bytes = new Uint8Array(await new Response(packed).arrayBuffer());
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join(
    "",
  );
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export async function decodeProof(payload: string): Promise<Proof> {
  let data: unknown;
  try {
    const binary = atob(payload.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    data = JSON.parse(await inflate(bytes));
  } catch (error) {
    if (error instanceof ProofError) throw error;
    throw new ProofError("The link is damaged or incomplete.");
  }
  return validate(data);
}

async function inflate(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
    .getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new ProofError("The link holds too much data.");
    }
    text += decoder.decode(value, { stream: true });
  }
}

function validate(data: unknown): Proof {
  const { v, challenge, name, code } = (data ?? {}) as Record<string, unknown>;
  if (v !== undefined && v !== 1)
    throw new ProofError("The link uses an unknown format.");
  if (
    typeof challenge !== "string" ||
    typeof name !== "string" ||
    typeof code !== "string"
  )
    throw new ProofError("The link is missing part of the proof.");
  if (!name.trim() || name.length > MAX_NAME)
    throw new ProofError(`A name needs 1 to ${MAX_NAME} characters.`);
  if (code.length > MAX_CODE)
    throw new ProofError(`A solution can hold ${MAX_CODE} characters.`);
  return { challenge, name, code };
}
