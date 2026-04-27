# FormBuilder POC

Sandbox comparing two FormBuilder implementations and demonstrating async-validation patterns:

| POC folder | Description | Library |
|---|---|---|
| `src/formik-poc/` | Mirrors `white-label-demo/apps/affiliate-cms/src/vendor/components/form-builder/FormBuilder.tsx` | Formik + Yup |
| `src/rhf-poc/` | Correctly-written react-hook-form FormBuilder: per-field re-render, no root `watch()`, errors via `Controller.fieldState` | react-hook-form + Yup |
| `src/async-poc/` | Side-by-side async-validation comparison (RHF vs Formik) against a mock API | both |

The two main forms render the **same registration form** against the **same Yup schema** (`src/shared/exampleSchema.ts`) so the comparison is apples-to-apples.

## Run

```bash
npm install
npm run dev
```

Vite serves on http://localhost:5173 (or 5179 if 5173 is in use).

## What to look at

### Tab: Formik / React Hook Form / Side-by-side

1. **Per-field render badges** — the small `r:N` badge next to each text-input label is that field's render count. Type a single character into ONE field and watch the other fields' counts:
   - **Formik**: all fields' counts climb (whole-form re-render — library-inherent).
   - **React Hook Form**: only the changed field's count climbs, because the FormBuilder doesn't subscribe to all values at the root and reads errors from `Controller.fieldState`.
   - StrictMode (if enabled) doubles all counts in dev — only the *relative deltas* matter. The current `src/main.tsx` has StrictMode commented out so counts are 1:1 with real renders.
2. **Live values panel** — debounced snapshot via the FormBuilder's `onValuesChange` / `onValueChange` callback (180 ms in Formik, 100 ms in RHF).
3. **Validation** — same Yup schema, same error messages on both sides.
4. **TypeScript safety** — RHF uses `Path<T>` so misspelled `name` props are compile errors. The Formik version uses `Extract<keyof T, string>` (similar but less rigorous in nested cases).

### Tab: Async Validation

Two side-by-side forms — username + promo code, validated against a mock API (600 ms latency, 400 ms debounce, in-memory cache, abort-on-supersede). Same UX, but the RHF version uses ~30 lines of glue while the Formik version needs ~80 because Formik doesn't expose per-field `isValidating`.

Mock data:
- **Taken usernames**: `admin`, `alice`, `bob`, `jameschin`
- **Valid promo codes**: `WELCOME10`, `GAMEON`, `BONUS50`

The right-side **API call log** shows which keystrokes actually reached the "server" — proves debounce + cache work.

## The anti-pattern this RHF FormBuilder deliberately avoids

A common production mistake (we found it in a real codebase) is calling `watch()` at the top of the FormBuilder:

```ts
// ❌ DON'T DO THIS — defeats RHF's per-field re-render model
const watchedValues = useWatch({ control });
const allValues = watch();
```

Both subscriptions cause the entire `FormBuilder` component to re-render on every keystroke, which cascades to every `Controller` subtree. Net result: same perf as Formik. The `src/rhf-poc/FormBuilder.tsx` in this repo is structured to avoid that — values needed for cross-cutting concerns are pulled into leaf observers (`ValueChangeObserver`, `ActionsRenderer`) that re-render in isolation, and per-field errors come from `Controller.fieldState` (message-stable).

## Mapped files

### Formik POC
- `src/formik-poc/FormBuilder.tsx` ← `vendor/components/form-builder/FormBuilder.tsx`
- `src/formik-poc/types.ts` ← `vendor/components/form-builder/type.ts`
- `src/formik-poc/fields/*` ← subset: text, password, select, textarea, checkbox, custom

### RHF POC
- `src/rhf-poc/FormBuilder.tsx` — root component (no `watch()`), `FieldRenderer`, `ValueChangeObserver`, `ActionsRenderer`
- `src/rhf-poc/types.ts` — discriminated `FormBuilderField` union with `Path<T>`-typed `name`
- `src/rhf-poc/fields/*` — minimal `TextInput`, `TextAreaInput`, `Dropdown`, `CheckboxInput`, `Button`

### Async POC
- `src/async-poc/mockApi.ts` — mock backend + `createAsyncValidator` (debounce + cache + abort)
- `src/async-poc/RhfAsyncForm.tsx` — `Controller` + `rules.validate` + `fieldState.isValidating`
- `src/async-poc/FormikAsyncForm.tsx` — Formik equivalent with hand-rolled per-field validating tracker
- `src/async-poc/AsyncTextInput.tsx` — shared text input with spinner / check / cross icons
- `src/async-poc/ApiCallLog.tsx` — live log of API hits

### Shared
- `src/shared/classNames.ts` — port of the `clsx + tailwind-merge` utility
- `src/shared/exampleSchema.ts` — registration form Yup schema + initial values
- `src/shared/ResultPanel.tsx` — reusable live-values / submitted-payload / render-count panel
- `src/shared/useRenderCount.ts` — render counter hook (used by wrappers)
- `src/shared/RenderBadge.tsx` — inline `r:N` badge embedded in field labels

## Recording a comparison video

`scripts/record-comparison.mjs` drives the page in headless Chromium and saves a WebM video to `recordings/`. Useful for stakeholder demos.

```bash
npm run dev   # in one terminal
node scripts/record-comparison.mjs
```

## Out of scope

- Not every field type from the original FormBuilders is ported — only enough (text/password/select/textarea/checkbox/custom) to demonstrate each API
- No tests
- No router (single-page tab switcher)
