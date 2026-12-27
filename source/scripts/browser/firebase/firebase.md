# OpenLib Firebase Library

`firebase.js` provides the browser global `window.Firebase` for Firebase Authentication, Firestore, and Analytics.

## Load Library

```html
<script type="module" src="https://openlib.in/scripts/browser/firebase/firebase.min.js"></script>
```

## Usage

Run the following in a JavaScript module after loading the library:

```js
const initialized = await window.Firebase.init();
if (!initialized) {
  throw new Error("Firebase initialization failed");
}
```

## Examples

### Authenticate with Google

```js
const authUser = await window.Firebase.loginWithGoogle();
const profile = window.Firebase.getUser();

await window.Firebase.logout();
```

### Read a collection and get the next page

```js
const firstPage = await window.Firebase.read("books", {
  size: 20,
  search: { key: "category", value: "fiction" },
  sort: true
});

const nextPage = await window.Firebase.read("books", {
  size: 20,
  search: { key: "category", value: "fiction" },
  sort: true,
  lastDoc: firstPage.lastDoc
});
```

### Read one document

```js
const result = await window.Firebase.read("books", "book-id");
const book = result.data[0] ?? null;
```

### Write a document

```js
await window.Firebase.write("books", "book-id", {
  title: "OpenLib"
});
```

### Log an Analytics event

```js
window.Firebase.log("article_view", { article_id: "article-id" });
```

### Listen for user changes

```js
window.addEventListener("message", (event) => {
  if (event.data?.type === "USER_REFRESH") {
    const profile = event.data.data;
    console.log(profile);
  }
});
```

## Reference

| Method | Signature | Use |
|---|---|---|
| `init` | `() => Promise<boolean>` | Load Firebase configuration and initialize Firebase. Returns `true` on success, otherwise logs the error and returns `false`. |
| `read` | `<T>(collectionName: string, options?: string \| FirebaseReadOptions) => Promise<FirebaseReadResult<T>>` | Read one document by ID or a collection page. |
| `write` | `<T extends Record<string, unknown>>(collectionName: string, docId: string, data: T) => Promise<void>` | Merge data into a document, creating it if needed. |
| `loginWithGoogle` | `() => Promise<FirebaseAuthUser>` | Sign in with Google and return the Firebase Auth user. |
| `logout` | `() => Promise<void>` | Sign out the current user. |
| `getUser` | `() => FirebaseUserProfile \| null` | Return the application's Firestore profile for the current user, or `null`. |
| `log` | `(eventName: string, params?: Record<string, unknown>) => void` | Send an Analytics event. |
| `publish` | `(event: string, data?: unknown) => void` | Broadcast a message to the current window and its parent, if present. |

Collection reads return `{ data, hasMore, lastDoc }`. Pass `lastDoc` back unchanged to fetch the next page. A document read uses the same result shape, with zero or one item in `data` and `hasMore` set to `false`. Read and write errors reject their promises.

## TypeScript Interfaces

```ts
export interface FirebaseAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
}

export interface FirebaseUserProfile {
  id: string;
  email?: string;
  name?: string;
  image?: string;
  contact?: string;
  role?: string;
  [field: string]: unknown;
}

export interface FirebaseReadOptions {
  /** Document ID for a single-document read. */
  docId?: string | null;
  /** Collection page size; defaults to 20 and is capped at 100. */
  size?: number;
  /** Cursor returned from the preceding collection read. Pass it back unchanged. */
  lastDoc?: unknown | null;
  /** Exact-match filter. A null value disables the filter. */
  search?: { key: string; value: unknown };
  /** Order collection results by document ID. */
  sort?: boolean;
}

export interface FirebaseReadResult<T = Record<string, unknown>> {
  data: Array<T & { id: string }>;
  hasMore: boolean;
  /** Opaque pagination cursor; for a document read, this is the returned data item. */
  lastDoc: unknown | null;
}

export interface FirebaseApi {
  init(): Promise<boolean>;
  read<T = Record<string, unknown>>(
    collectionName: string,
    options?: string | FirebaseReadOptions
  ): Promise<FirebaseReadResult<T>>;
  write<T extends Record<string, unknown>>(
    collectionName: string,
    docId: string,
    data: T
  ): Promise<void>;
  loginWithGoogle(): Promise<FirebaseAuthUser>;
  logout(): Promise<void>;
  getUser(): FirebaseUserProfile | null;
  log(eventName: string, params?: Record<string, unknown>): void;
  publish(event: string, data?: unknown): void;
}

declare global {
  interface Window {
    Firebase: FirebaseApi;
  }
}
```

## Prerequisites / Notes

- `init()` fetches `firebase.config.json` relative to the page URL. Make that file available at the expected URL and configure Firebase services and access rules.
- The page must be served from a secure context for Firebase services that require it.
- For cross-window messages, validate `event.origin` before trusting `event.data`.
- Auth, Firestore, and Analytics operations require successful initialization.
