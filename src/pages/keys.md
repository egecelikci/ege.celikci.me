---
title: "keys"
templateEngine: [vto, md]
---

## age

I don’t use PGP, but you might want to check [age-encryption](https://age-encryption.org/#encrypting-to-a-github-user) as an encryption method for sensitive information you might send me over insecure channels.

```text
age1vryy7ntgdxrvr4lcevvhqr78yp4wpud42ahcdn0ah7ggtuqxfymq9hw07s
```

## SSH

- [{{ git.host }}/{{ author.username }}.keys](https://{{ git.host }}/{{ author.username }}.keys)
- [codeberg.org/{{ author.username }}.keys](https://codeberg.org/{{ author.username }}.keys)
- [github.com/{{ author.username }}.keys](https://github.com/{{ author.username }}.keys)
- [meta.sr.ht/~{{ author.username }}.keys](https://meta.sr.ht/~{{ author.username }}.keys)

### signing

[`allowed_signers`](/allowed_signers) lists the keys below in the form `ssh-keygen -Y verify` reads, and [`allowed_signers.sig`](/allowed_signers.sig) is a signature over that exact file, made with one of them:

```sh
ssh-keygen -Y verify -f allowed_signers -I {{ keys.principal }} -n "allowed signers" -s allowed_signers.sig <allowed_signers
```

A good signature means the file has not changed since I signed it. It cannot mean these are my keys — for that, compare a fingerprint below with a copy you already trust.

{{ for key of keys.signing }}
#### public signing key of {{ key.machine }}

```text
{{ key.publicKey }}
{{ key.fingerprint }}
```
{{ /for }}

#### withdrawn keys

A withdrawn key keeps a `valid-before` timestamp: what it signed before then still verifies, anything after does not.

{{ for key of keys.retired }}
- `{{ key.machine }}`, valid before `{{ key.validBefore }}`: `{{ key.fingerprint }}`
{{ /for }}

The same keys and their commits are at [Forgejo](https://{{ git.host }}/{{ author.username }}/{{ author.username }}), [Codeberg](https://codeberg.org/{{ author.username }}/{{ author.username }}), [GitHub](https://github.com/{{ author.username }}/{{ author.username }}) and [sourcehut](https://git.sr.ht/~{{ author.username }}/{{ author.username }}); the [site source](https://{{ git.host }}/{{ author.username }}/{{ site.host }}/src/branch/main/src/allowed_signers) has the file's own history.

## Matrix

- **[@{{ author.social.matrix.username }}:{{ author.social.matrix.homeserver }}](https://matrix.to/#/@{{ author.social.matrix.username }}:{{ author.social.matrix.homeserver }})**
  {{ for device of author.social.matrix.devices }}
  - `{{ device.id }}` ({{ device.name }})
    {{ /for }}
