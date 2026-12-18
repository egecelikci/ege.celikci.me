/**
 * Unit tests for the `allowed_signers` builder: the key list, the file it generates, and the signature over that file.
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { allowedSigners, fingerprint } from "./keys.ts";
import { keys, principal } from "../src/_data/keys.ts";

const SIGNERS = fileURLToPath(
  new URL("../src/allowed_signers", import.meta.url),
);
const SIGNATURE = `${SIGNERS}.sig`;

/** Fingerprints the forges publish for these keys, in list order: a wrong blob fails here instead of on the page. */
const PUBLISHED = [
  "SHA256:6WRFhp00AK5bFhk8bu49R4EdexnBzFkQfwNmVAvCqTo", // bilgisayar, authentication
  "SHA256:7CD4pY88l2RPQqhjQqXJ08JSxa/oscCMzp/pG7whClY", // bilgisayar, signing
  "SHA256:+Ra4N1GRPC+RXPjxIV1k+Gn/5r0KV9B+Fn0qklITWfA", // telefon, authentication
  "SHA256:Jul/A66boiH0cRTcyAnQvQtZR5WntFxQnWozMJ7gL3A", // telefon, signing
  "SHA256:W+kJ4PXAbhBCY0oWsC3p2SBRd6V3n0T6PiJWqHZTwHU", // sunucu, authentication
  "SHA256:ZcM7eAATrbS6yAXVFRv4zl6LWJ3cAPK+oh5cDO5t5P4", // sunucu, signing
  "SHA256:vTcqXW1b3WaQYtLRhr5MBH1MoCWfivG/pcRKOhvHdOg", // bilgisayar, signing, retired
  "SHA256:nX5UW7ppJ0ZxjVSU2zjz5mTks/Pv4GxfDJYDcLcGy5Y", // sunucu, signing, retired
  "SHA256:jxjLBvJOoot2eFpcwjjD8uyolNQjWwWEJhKzrmN95ew", // telefon, signing, retired
];

/** Whether `ssh-keygen` is on PATH; a machine without OpenSSH cannot check a signature. */
const hasSshKeygen = (() => {
  try {
    execFileSync("sh", ["-c", "command -v ssh-keygen"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

test("every key's derived fingerprint is the one the forges publish", () => {
  assert.deepEqual(
    keys.map((key) => fingerprint(key.publicKey)),
    PUBLISHED,
  );
});

test("expiry sits between the principal and the key, where OpenSSH reads it", () => {
  const entries = allowedSigners(principal, keys)
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"));

  assert.equal(entries.length, 6);
  for (const entry of entries) {
    const fields = entry.split(" ");
    assert.equal(fields[0], principal);
    assert.match(fields.at(-2) ?? "", /^(ssh-ed25519|ecdsa-sha2-nistp521)$/);
    assert.match(fields.at(-1) ?? "", /^[A-Za-z0-9+/]+={0,2}$/);
    if (fields.length === 4)
      assert.match(fields[1], /^valid-before="\d{14}Z"$/);
    else
      assert.equal(
        fields.length,
        3,
        `unexpected options on ${entry.slice(0, 40)}`,
      );
  }

  // A withdrawn key without its timestamp would be usable again, which is the whole thing the timestamp prevents.
  for (const key of keys.filter((key) => key.validBefore !== undefined)) {
    assert.ok(
      allowedSigners(principal, keys).includes(
        `valid-before="${key.validBefore}" ${key.publicKey}`,
      ),
    );
  }
});

test("the committed file is exactly what the key list generates", () => {
  assert.equal(readFileSync(SIGNERS, "utf8"), allowedSigners(principal, keys));
});

test("a malformed or duplicated key is refused", () => {
  const [first] = keys;
  assert.throws(
    () => allowedSigners(principal, [{ ...first, publicKey: "ssh-ed25519" }]),
    /type> <base64/,
  );
  assert.throws(
    () => allowedSigners(principal, [first, first]),
    /listed twice/,
  );
  assert.throws(
    () => allowedSigners(principal, [{ ...first, validBefore: "2026-12-15" }]),
    /YYYYMMDDHHMMSSZ/,
  );
});

test("the committed signature verifies against the committed file", (t) => {
  if (!hasSshKeygen) return t.skip("ssh-keygen is not installed");
  if (!existsSync(SIGNATURE))
    return t.skip("src/allowed_signers.sig does not exist yet");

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
    { input: readFileSync(SIGNERS), encoding: "utf8" },
  );
  assert.match(output, /^Good "allowed signers" signature for /);
});
