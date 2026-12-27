# OpenLib Firebase Library

`firebase.js` provides a browser global, `window.Firebase`, for Firebase Auth, Firestore, and Analytics. It is a browser script, not an npm package.

## Load and initialize

Load the deployed browser module in the page:

```html
<script type="module" src="https://openlib.in/scripts/browser/firebase/firebase.min.js"></script>
```

Then initialize it once before using Auth, Firestore, or Analytics:

```ts
const ready = await window.Firebase.init();
if (!ready) {
  throw new Error("Firebase initialization failed");
}
```

Initialization fetches `firebase.config.json` relative to the page URL. It returns `true` on success and logs an error and returns `false` on failure.

## TypeScript declarations

Add a declaration file such as `src/types/firebase.d.ts` to your TypeScript client:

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

## API and examples

### Authentication

```ts
const authUser = await window.Firebase.loginWithGoogle();
const profile = window.Firebase.getUser();

await window.Firebase.logout();
```

`loginWithGoogle()` returns the Firebase Auth user. `getUser()` returns the application's Firestore profile (`users/{uid}`), or `null` when no profile is available. Auth operations reject if initialization failed or the operation fails.

### Read Firestore

```ts
interface Book {
  title: string;
  category: string;
}

const page = await window.Firebase.read<Book>("books", {
  size: 20,
  search: { key: "category", value: "fiction" },
  sort: true
});

const bookResult = await window.Firebase.read<Book>("books", "book-id");
const book = bookResult.data[0];
```

Collection reads return `{ data, hasMore, lastDoc }`. Pass `lastDoc` unchanged as the next read's cursor, keeping the other query options the same:

```ts
const nextPage = await window.Firebase.read<Book>("books", {
  size: 20,
  search: { key: "category", value: "fiction" },
  sort: true,
  lastDoc: page.lastDoc
});
```

Single-document reads return the same result shape, with `data` containing zero or one document and `hasMore` set to `false`.

### Write Firestore

```ts
await window.Firebase.write("books", "book-id", {
  title: "OpenLib"
});
```

Writes merge into the existing document, creating it if needed. Read and write errors reject their promises.

### Analytics

```ts
window.Firebase.log("article_view", { article_id: "article-id" });
```

### Listen for user changes

Auth changes are broadcast as `USER_REFRESH` messages on `window`. The message's `data` is the user profile or `null`:

```ts
window.addEventListener("message", (event: MessageEvent) => {
  if (event.data?.type === "USER_REFRESH") {
    const profile = event.data.data as FirebaseUserProfile | null;
  }
});
```

`publish(event, data)` can also broadcast a custom message. For iframe messages, validate `event.origin` before trusting the message.
