# OpenLib Crypto for Node.js

The Node library is an ES module that exports its encryption methods.

## Load Library

Download `crypto.min.mjs` from `https://openlib.in/node/crypto/crypto.min.mjs` and import it into your application:

```js
import {
  init,
  encrypt,
  decrypt,
  encjson,
  decjson
} from "./crypto.min.mjs";
```

## Usage

Set the default secret once, then encrypt and decrypt values:

```js
init("custom-secret");

const encrypted = await encrypt({ userId: "user-123" });
const value = await decrypt(encrypted);
```

## Examples

### Encrypt and decrypt structured JSON

```js
const encryptedConfig = await encjson({
  name: "Ada",
  roles: ["reader"]
});

const config = await decjson(encryptedConfig);
```

### Override the default secret for one operation

```js
const encrypted = await encrypt(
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

export interface OpenLibCrypto {
  init(customSecret?: string): string;
  encrypt(value: JsonValue, customSecret?: string): Promise<string>;
  decrypt(payload: string, customSecret?: string): Promise<JsonValue>;
  encjson(value: JsonValue | string, customSecret?: string): Promise<EncryptedJson>;
  decjson(value: EncryptedJson | string, customSecret?: string): Promise<JsonValue>;
}
```

## Prerequisites / Notes

- Run on a Node.js version that supports Web Crypto through `node:crypto`.
- Async operations reject for invalid payloads, invalid JSON input, or a wrong secret.
- `init()` stores the default secret as Base64 internally and decodes it when used. Base64 is encoding, not encryption or secret protection.
- The built-in default is embedded in the library and is not suitable for sensitive data. Supply secrets through a secure environment or configuration mechanism; do not hard-code them or treat encryption as access control.
