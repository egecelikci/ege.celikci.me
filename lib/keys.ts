/**
 * The `allowed_signers` file readers verify my signatures against, built from the key list in `src/_data/keys.ts`.
 *
 * A fingerprint is derived from the key instead of stored beside it: the same fact written twice is a second thing to get wrong, and `ssh-keygen -lf` already prints exactly this form.
 * @module
 */

import { createHash } from "node:crypto";

/** One key I use, and the machine and purpose it belongs to. */
export interface MachineKey {
  /** Host name as I call it: `bilgisayar`, `telefon`, `sunucu`. */
  readonly machine: string;
  /** What the key does there: log in to servers, or sign commits. */
  readonly purpose: "authentication" | "signing";
  /** `<type> <base64>` with no comment, which is the trailing two fields `allowed_signers` wants. */
  readonly publicKey: string;
  /**
   * Set once a key is withdrawn: signatures made before this OpenSSH timestamp still verify, later ones do not.
   * This is what makes retiring a key honest — old commits keep their badges, a stolen key cannot sign anything new.
   */
  readonly validBefore?: string;
}

/** Throws unless every key is a single `<type> <base64>` line, with no key used twice. */
function assertWellFormed(keys: readonly MachineKey[]): void {
  const seen = new Set<string>();
  for (const key of keys) {
    const fields = key.publicKey.trim().split(/\s+/);
    if (fields.length !== 2 || !/^[a-z0-9-]+$/.test(fields[0])) {
      throw new Error(
        `${key.machine} ${key.purpose}: not a "<type> <base64>" key`,
      );
    }
    if (seen.has(key.publicKey)) {
      throw new Error(
        `${key.machine} ${key.purpose}: the same key is listed twice`,
      );
    }
    seen.add(key.publicKey);
    if (key.validBefore !== undefined && !/^\d{14}Z$/.test(key.validBefore)) {
      throw new Error(
        `${key.machine} ${key.purpose}: validBefore must be YYYYMMDDHHMMSSZ`,
      );
    }
  }
}

/** `SHA256:…` fingerprint in the form `ssh-keygen -lf` prints for the same key. */
export function fingerprint(publicKey: string): string {
  const blob = publicKey.trim().split(/\s+/)[1];
  if (blob === undefined)
    throw new Error(`not a public key line: ${publicKey}`);
  const digest = createHash("sha256")
    .update(Buffer.from(blob, "base64"))
    .digest("base64");
  return `SHA256:${digest.replace(/=+$/, "")}`;
}

/** The header of the published file: how to use it, and the one thing a signature over it cannot tell you. */
const HEADER = `# Who may sign on my behalf, in the form \`ssh-keygen -Y verify\` reads.
# Generated from src/_data/keys.ts by tools/keys.ts; edit that, then regenerate.
#
# allowed_signers.sig beside this file was made with one of the keys below. A good
# signature only proves this file has not changed since; it cannot prove the keys
# are mine. Compare a fingerprint with a copy you already trust.
#
#   ssh-keygen -Y verify -f allowed_signers -I ege@celikci.me \\
#     -n "allowed signers" -s allowed_signers.sig < allowed_signers`;

/**
 * The published `allowed_signers` text: active signing keys first, then withdrawn ones with the timestamp each was good until.
 * Ordering is fixed by the input list, so regenerating an unchanged list produces the same bytes the signature was made over.
 */
export function allowedSigners(
  principal: string,
  keys: readonly MachineKey[],
): string {
  assertWellFormed(keys);
  const signing = keys.filter((key) => key.purpose === "signing");
  const active = signing.filter((key) => key.validBefore === undefined);
  const retired = signing.filter((key) => key.validBefore !== undefined);
  const lines = [
    HEADER,
    "",
    ...active.map((key) => `# ${key.machine}\n${principal} ${key.publicKey}`),
    ...retired.map(
      (key) =>
        `# ${key.machine}, retired: valid before ${key.validBefore}\n${principal} valid-before="${key.validBefore}" ${key.publicKey}`,
    ),
  ];
  return `${lines.join("\n")}\n`;
}
