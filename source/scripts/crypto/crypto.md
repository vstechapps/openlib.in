# OpenLib Crypto Library

`crypto.js` exposes its browser API as `Crypto`.

## Load Library

```html
<script src="https://openlib.in/scripts/crypto/crypto.min.js"></script>
```

## Usage

Initialize the default secret once, then call the async encryption methods:

```js
Crypto.init("custom-client-secret");

const encrypted = await Crypto.encrypt({ userId: "user-123" });
const value = await Crypto.decrypt(encrypted);
```

## Examples

### Encrypt and decrypt structured JSON

```js
const encryptedConfig = await Crypto.encjson({
  name: "Ada",
  roles: ["reader"]
});

const config = await Crypto.decjson(encryptedConfig);
```

### Override the default secret for one operation

```js
const encrypted = await Crypto.encrypt(
  { userId: "user-123" },
  "one-time-secret"
);
```

## Reference

| Method | Signature | Use |
|---|---|---|
| `init` | `(customSecret?: string) => string` | Set the default secret for subsequent calls and return it. |
| `encrypt` | `(value: JsonValue, customSecret?: string) => Promise<string>` | Encrypt one value. |
| `decrypt` | `(payload: string, customSecret?: string) => Promise<JsonValue>` | Decrypt one value. |
| `encjson` | `(value: JsonValue \| string, customSecret?: string) => Promise<EncryptedJson>` | Recursively encrypt JSON values and object keys. |
| `decjson` | `(value: EncryptedJson \| string, customSecret?: string) => Promise<JsonValue>` | Recursively decrypt JSON values and object keys. |

If a method's `customSecret` argument is omitted, it uses the value set by `init()`, or the built-in default.

## TypeScript Interfaces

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

## Prerequisites / Notes

- Requires browser Web Crypto APIs and a secure context such as HTTPS.
- Async operations reject for invalid payloads, invalid JSON input, or a wrong secret.
- `init()` stores the default secret as Base64 internally and decodes it when used. Base64 is encoding, not encryption or secret protection.
- The built-in default is included in client-side code. Do not rely on it to protect sensitive data or replace server-side access control.
