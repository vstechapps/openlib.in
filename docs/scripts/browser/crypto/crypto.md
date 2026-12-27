# OpenLib Crypto Library

`crypto.js` exposes its API as `window.Crypto`.

## Load

Load the browser script before calling the API:

```html
<script src="https://openlib.in/scripts/browser/crypto/crypto.min.js"></script>
```

## TypeScript declarations

Add a declaration file such as `src/types/openlib-crypto.d.ts`:

```ts
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type EncryptedJson =
  | string
  | EncryptedJson[]
  | { [key: string]: EncryptedJson };

export interface OpenLibCryptoApi {
  init(customSecret?: string): string;
  encrypt(value: JsonValue, customSecret?: string): Promise<string>;
  decrypt(value: string, customSecret?: string): Promise<JsonValue>;
  encjson(value: JsonValue | string, customSecret?: string): Promise<EncryptedJson>;
  decjson(value: EncryptedJson | string, customSecret?: string): Promise<JsonValue>;
}

declare global {
  interface Window {
    Crypto: OpenLibCryptoApi;
  }
}
```

## API and examples

```ts
window.Crypto.init("custom-client-secret");

const encrypted = await window.Crypto.encrypt({ userId: "user-123" });
const value = await window.Crypto.decrypt(encrypted);

const encryptedConfig = await window.Crypto.encjson({
  name: "Ada",
  roles: ["reader"]
});
const config = await window.Crypto.decjson(encryptedConfig);
```

| Method | Signature | Use |
|---|---|---|
| `init` | `(customSecret?: string) => string` | Set the default secret for later calls. |
| `encrypt` | `(value: JsonValue, customSecret?: string) => Promise<string>` | Encrypt one value. |
| `decrypt` | `(payload: string, customSecret?: string) => Promise<JsonValue>` | Decrypt one value. |
| `encjson` | `(value: JsonValue \| string, customSecret?: string) => Promise<EncryptedJson>` | Recursively encrypt JSON values and object keys. |
| `decjson` | `(value: EncryptedJson \| string, customSecret?: string) => Promise<JsonValue>` | Recursively decrypt JSON values and object keys. |

When omitted, `customSecret` uses the value set by `init()`, or the built-in default. Use `encrypt`/`decrypt` for individual values and `encjson`/`decjson` for structured data.

## Requirements and security

- Requires browser Web Crypto APIs and a secure context such as HTTPS.
- Async operations reject for invalid payloads, invalid JSON input, or a wrong secret.
- The built-in default is included in client-side code; do not rely on it to protect sensitive data or replace server-side access control.
