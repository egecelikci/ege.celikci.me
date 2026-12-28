export const site = {
  title: "ege.celikci.me",
  host: "ege.celikci.me",
  domain: "celikci.me",
  lang: "en",
  url: "https://ege.celikci.me",
};

export const git = {
  host: "git.celikci.me",
};

const USERNAME = "egecelikci";
const EMAIL = "ege@celikci.me";
const MATRIX_USER = "eg";
const MATRIX_HOST = "metropolis.nexus";
const ATPROTO_DID = "did:plc:ecyojzioziuposnh6utazpu6";
const SIGNAL_URL =
  "aHR0cHM6Ly9zaWduYWwubWUvI2V1L3owc1ZpZzFYYzFtMWdNU0RwRnFWMDF1Qk5wSXZBV3d5X1k4aFVJNlhBckczcXBKNnVmcExsNVNSRlB4a3NzYWM=";

export const atproto = {
  did: ATPROTO_DID,
  handle: "ege.celikci.me",
};

export const author = {
  name: "Ege Çelikçi",
  email: EMAIL,
  username: USERNAME,
  social: {
    mastodon: {
      name: "@eg@ieji.de",
      url: "https://ieji.de/@eg",
    },
    bluesky: {
      name: atproto.handle,
      url: `https://bsky.app/profile/${atproto.did}`,
    },
    matrix: {
      username: MATRIX_USER,
      homeserver: MATRIX_HOST,
      devices: [
        { name: "Element", id: "BqCwWqpgH6" },
        {
          name: "Element X",
          id: "3ozVvWGeJx",
        },
      ],
    },
  },
  links: [
    {
      id: "signal",
      name: "Signal",
      url: atob(SIGNAL_URL),
    },
    {
      id: "matrix",
      name: "Matrix",
      url: `https://matrix.to/#/@${MATRIX_USER}:${MATRIX_HOST}`,
      keyUrl: "/keys#matrix",
    },
    {
      id: "email",
      name: "Email",
      url: `mailto:${EMAIL}`,
    },
    {
      id: "github",
      name: "GitHub",
      url: `https://github.com/${USERNAME}`,
      relMe: true,
    },
    {
      id: "codeberg",
      name: "Codeberg",
      url: `https://codeberg.org/${USERNAME}`,
      relMe: true,
    },
    {
      id: "forgejo",
      name: "Forgejo",
      url: `https://${git.host}/${USERNAME}`,
      relMe: true,
    },
    {
      id: "listenbrainz",
      name: "ListenBrainz",
      url: `https://listenbrainz.org/user/${USERNAME}`,
    },
    {
      id: "steam",
      name: "Steam",
      url: `https://steamcommunity.com/id/${USERNAME}`,
    },
  ],
};
