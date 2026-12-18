/**
 * The SSH keys that identify me, written down once.
 *
 * The keys page, the published `allowed_signers` and (from this list) each machine's own `id_*.pub` read from here, so a rotation edits one entry instead of four files that drift apart between rotations.
 * @module
 */

import { fingerprint, type MachineKey } from "../../lib/keys.ts";

/** The principal every signature of mine is made under. */
export const principal = "ege@celikci.me";

/** Every key, active and withdrawn; a withdrawn one keeps its `validBefore` so what it signed stays verifiable. */
export const keys: readonly MachineKey[] = [
  {
    machine: "bilgisayar",
    purpose: "authentication",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBACT+2kvwUffN24csYyNlkM/dG+TkrVjGmxwwImoxOc7qtxYRnybtIoIf3DUgBI/XmNxSZaTquyMGBewK1hKFZUZ2AFF/X8ONr9D45IX8aAeNmOLr1Ow8FNZe3EwfG6VDzXC0VqdQ+UC1HVD5NKCvDYr42WE6Yj4/NGAL1lLzd4W+2ym4g==",
  },
  {
    machine: "bilgisayar",
    purpose: "signing",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBAGYZ9zh+td31RbCUvPCuuQo1++jy1j/DxdNfylR44fOkB5YwjQKXRz4PcbCTn4JyeveBkjfsC8lJjZkW8hx8X6CGgDn0/mXORaILSsBA/IkSd5hXj4D72htcTPQFt6coM1LYuHRwIwUOQXB8PRcpJlXzBSpJhubJoUxwGKE+eUGda8VBg==",
  },
  {
    machine: "telefon",
    purpose: "authentication",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBAHnuKW4j6jxZP6Fcc9HECQJngez3EXYwE7nY024iHZA6Vpb3LTnz367LSDIzoawT7EJlPXushvM5e6EzxJhfTUuRQHyqpf4oILHAQOa2iuaUHHglmR0JR6A0nBJWr/BcUqAlIolPkO6tekOtpmrliKnQBnFWMlFGglwS6+EJKN7rYYmWA==",
  },
  {
    machine: "telefon",
    purpose: "signing",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBAAVTnvQbUvbznPTVBTSt2XqyQq0IWKSVJNT9tgpXlSrSW5tx4u6qQEMeRUQux8VBuZ/zGavEFw/IAp/mtIO9LKnCAFKGtnbg/ouzSdVzO9S0lAsuBcz3wQrhratIbNnrKaEghk7Uud+xSlMAah2NEMfcBTqnoZMouBlBSRUqu//vWac5A==",
  },
  {
    machine: "sunucu",
    purpose: "authentication",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBADKTUD0U3R+QE0IOZ9i2rDrvNSJJJAYSfIJSvEpdkK8yWDDSy0Ud7ObC/eRrPv0n3jrs3S4AUsr8Ih5nU/FMw5aQABiJf8J16UGeHjHDhRl2aw1fBlOmtPTMTCVtzpHNbmWFNAnYAADoPurkqqP1WlK6dbw9aFfoaKkNDETA+RXXUc3nw==",
  },
  {
    machine: "sunucu",
    purpose: "signing",
    publicKey:
      "ecdsa-sha2-nistp521 AAAAE2VjZHNhLXNoYTItbmlzdHA1MjEAAAAIbmlzdHA1MjEAAACFBAHXRc95Ti9cNKSVnuGlmgk0s63HCrxRUpYUFZHaLlBmiDUk3UjkV4rxaAfnCXg0Cy2V3fBLneA9X5BncB3rH0OWzQGAdBj6XJtwpAd8qcswLsajudpNVKeSPPOkuBipBas8F//NsAibu1JPCO9INeSrAWkuCBw4nSyOLS9MNhZ9IGrhjQ==",
  },
  {
    // Replaced in the 2026 rotation; commits it signed before this stay verified on every forge that reads this list.
    machine: "bilgisayar",
    purpose: "signing",
    publicKey:
      "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFThAK4bQKmz31+wv5lAK5BF1QLf0CT/qhr30iPtmiGT",
    validBefore: "20261215000000Z",
  },
  {
    // Superseded by sunucu's P-521 signing key in the 2026-12 rotation; the ed25519 key signed the handover commit.
    machine: "sunucu",
    purpose: "signing",
    publicKey:
      "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINm7ctoYtcljx4VxOkyBR6Hd7LTeYcKXeSoCHBurN9Li",
    validBefore: "20261217000000Z",
  },
  {
    // Replaced by telefon's P-521 signing key in the 2026-12 rotation.
    // The old ed25519 authentication key stays behind only for OpenWrt.
    machine: "telefon",
    purpose: "signing",
    publicKey:
      "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIF2XufuZr7u5/Yj4/qbkOBr7pbM3kCYQ6rlIKCPST5q3",
    validBefore: "20261219000000Z",
  },
];

/** The same entries with the fingerprint a reader compares, derived so it cannot disagree with the key. */
const withFingerprint = (key: MachineKey) => ({
  ...key,
  fingerprint: fingerprint(key.publicKey),
});

export default {
  principal,
  authentication: keys
    .filter((key) => key.purpose === "authentication")
    .map(withFingerprint),
  signing: keys
    .filter((key) => key.purpose === "signing" && key.validBefore === undefined)
    .map(withFingerprint),
  retired: keys
    .filter((key) => key.validBefore !== undefined)
    .map(withFingerprint),
};
