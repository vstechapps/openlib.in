# OpenLib Crypto for Node.js

The Node library is an ES module. Download `crypto.min.mjs` from `https://openlib.in/scripts/node/crypto/crypto.min.mjs`, then import it from your local file.

```js
import {
  DEFAULT_SECRET,
  init,
  encrypt,
  decrypt,
  encjson,
  decjson
} from "./crypto.min.mjs";
```

## TypeScript API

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
  DEFAULT_SECRET: string;
  init(customSecret?: string): string;
  encrypt(value: JsonValue, customSecret?: string): Promise<string>;
  decrypt(payload: string, customSecret?: string): Promise<JsonValue>;
  encjson(value: JsonValue | string, customSecret?: string): Promise<EncryptedJson>;
  decjson(value: EncryptedJson | string, customSecret?: string): Promise<JsonValue>;
}
```

## Usage

```js
init("custom-secret");

const encrypted = await encrypt({ userId: "user-123" });
const value = await decrypt(encrypted);

const encryptedConfig = await encjson({ name: "Ada", roles: ["reader"] });
const config = await decjson(encryptedConfig);
```

`init()` sets the default secret for later calls. Pass a `customSecret` to an individual method to override it. Use `encrypt`/`decrypt` for individual values and `encjson`/`decjson` for structured JSON.

## Requirements and security

- Run with a Node.js version that supports `node:crypto` Web Crypto (`webcrypto`).
- Async operations reject for invalid payloads, invalid JSON input, or a wrong secret.
- `DEFAULT_SECRET` is embedded in the library and is not suitable for protecting sensitive data. Supply a secret through a secure environment/configuration mechanism; do not hard-code it or treat client-side encryption as access control.