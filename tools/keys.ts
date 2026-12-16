/**
 * Regenerate `src/allowed_signers` from the key list, then say whether the committed `.sig` still covers it.
 *
 * The signature cannot be made here: it needs a private key, which lives on the machine that owns it. So this writes the file and prints the one command to run there.
 * @module
 */

import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { allowedSigners } from "../lib/keys.ts";
import { keys, principal } from "../src/_data/keys.ts";

const RELATIVE = "src/allowed_signers";
const SIGNERS = fileURLToPath(new URL(`../${RELATIVE}`, import.meta.url));
const SIGNATURE = `${SIGNERS}.sig`;

if (import.meta.main) {
  await writeFile(SIGNERS, allowedSigners(principal, keys));

  const signature = await readFile(SIGNATURE, "utf8").catch(() => null);
  if (signature === null) {
    console.log(
      `✗ wrote ${RELATIVE}; no signature yet. Sign it where the private key is:`,
    );
    console.log(
      `  ssh-keygen -Y sign -f ~/.ssh/id_sign_ed25519 -n "allowed signers" ${RELATIVE}`,
    );
  } else {
    try {
      const output = execFileSync(
        "ssh-keygen",
        [
          "-Y",
          "verify",
          "-f",
          SIGNERS,
          "-I",
          principal,
          "-n",
          "allowed signers",
          "-s",
          SIGNATURE,
        ],
        {
          input: await readFile(SIGNERS),
          encoding: "utf8",
          stdio: ["pipe", "pipe", "pipe"],
        },
      );
      console.log(
        `✓ wrote ${RELATIVE}${output.trimEnd().replace(/^/, " and the signature still verifies: ")}`,
      );
    } catch {
      console.log(
        `✗ wrote ${RELATIVE}; the committed signature no longer covers it. Re-sign on the machine holding the key.`,
      );
      process.exitCode = 1;
    }
  }
}
