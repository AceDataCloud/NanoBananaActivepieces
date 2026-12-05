# Nano Banana for Activepieces

Create or edit Nano Banana images with Ace Data Cloud, then query the **same task ID**. This is an independent Ace integration, not an official Nano Banana product. [中文指南](README.zh-CN.md)

**Release state:** [`@acedatacloud/piece-nano-banana@0.1.6`](https://www.npmjs.com/package/@acedatacloud/piece-nano-banana/v/0.1.6) is published; its registry artifact and isolated CE installation were verified ([receipt](https://github.com/AceDataCloud/NanoBananaActivepieces/actions/runs/46997207279)). This source targets 0.1.7, which may not yet be published. Shared-catalog acceptance is pending.

## 1. Install the released package

[Activepieces community publication guide](https://www.activepieces.com/docs/build-pieces/sharing-pieces/community). For Activepieces CE 0.92.2+, a platform administrator uses **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry** and enters `@acedatacloud/piece-nano-banana` with a [published version](https://www.npmjs.com/package/@acedatacloud/piece-nano-banana). Once installed, search **Nano Banana** in a flow and confirm its name and icon. The four actions create, edit, retrieve one task and retrieve a batch of tasks.

The examples on `main` target 0.1.7. Until that version is published, use the [0.1.6 examples](https://github.com/AceDataCloud/NanoBananaActivepieces/tree/v0.1.6/examples) with the published 0.1.6 package.

![Official Activepieces custom-piece installation dialog](docs/screenshots/install-piece.png)

The screenshot is an official Activepieces documentation reference retrieved on 2026-10-18; it does not show this candidate installed. UI paths may differ by server version. Current contribution policy pauses unsolicited monorepo PRs; external npm publication is allowed. Official shared-catalog inclusion remains pending.

## 2. Register and obtain the correct API key

1. Register or sign in at [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen). The page prepares your **General Application** card automatically. If the card has no key, select **Create API Key** first.
2. Use the **General Application** card and confirm your account has **Nano Banana** access. General keys access entitled services; service-specific keys are limited to that service. Check [current pricing](https://platform.acedata.cloud/models?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen) before running the action. If the General Application balance is low, click **Top Up** on that card.
3. Click the copy button beside **API KEY** (marked **1**), or **Manage Keys** marked **2** to create a dedicated key.

![Copy the API key or open Manage Keys; real redacted screenshot](docs/screenshots/get-api-key-en.png)

4. For a dedicated key, choose **Manage Keys → Create**, name it `Activepieces Nano Banana`, set expiry and usage limits as needed. If **Allowed APIs** is enabled, include `/nano-banana/images` and `/nano-banana/tasks`. Copy the created key.

![Create a dedicated API key; real redacted screenshot](docs/screenshots/create-api-key-en.png)

These redacted Ace console screenshots are reused from the fixed source listed in [image provenance](docs/screenshots/source.json); they are not evidence of a new service request. Paste only the raw key into the Activepieces **Connection → Ace Data Cloud API key** field, without `Bearer `. A `platform-...` management token is not a generation API key. Never include credentials in exported flows.

## 3. First flow and result

1. Import [the credential-free quickstart](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/quickstart.json). It has Manual Trigger → Create Nano Banana task → Get Nano Banana task. The target instance also needs official `@activepieces/piece-manual-trigger@0.0.8`.
2. Select your own connection in both actions. Start with model `nano-banana-2-lite` and one image, 1K, 1:1. Review current price; these are sample inputs, not a price guarantee.
3. Run creation **once**, save `task_id`. Lookup maps that output automatically. If `pending`, wait and repeat only **Get Nano Banana task** using the same ID. Keep creation outside repeated polling.
4. Use `media_urls` only after `status=succeeded` and `success=true`; a pending preview is not final. Confirm one creation request and Credits deduction in [request history](https://platform.acedata.cloud/console/usages?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen). Task lookup does not create another item.

## 4. Edit a reference image

Select **Edit Nano Banana image**, enter the edit instructions, then provide one or more accessible HTTP(S) image URLs or Base64 `data:image/...;base64,...` values, one per line or as a JSON array. Each image must be at most 10 MB. Use only material you are authorized to edit. The [credential-free edit example](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/edit-quickstart.json) includes a placeholder: replace it with your own reference before running and select your own connection.

In 0.1.7, the complete encoded JSON request must not exceed 45 MiB, including Base64 expansion and text fields. Reduce the input size or use accessible image URLs if it is larger.

Leave **Aspect ratio** empty to use the closest supported ratio of the first reference; choose `auto` or a specific ratio explicitly if desired. All nine current API models are selectable, including separately priced `:official` variants. Nano Banana and Nano Banana 2 Lite, including their official variants, support **1K only**; Nano Banana 2, 2.1 and Pro also support 2K and 4K. Count is 1–4, and pricing can vary by model and resolution.

Submit the edit once, save `task_id` and query it with **Get Nano Banana task** until it completes. HTTP submission retries and the example step's retries are disabled. On a submission timeout, 5xx or missing task ID, inspect request history before trying again. A missing or mismatched task or a finished response without an image is reported as an error. Pending preview URLs are withheld from `data`, `result` and `media_urls`.

## 5. Query several existing tasks

**Get Nano Banana tasks** accepts 1–50 unique IDs, separated by commas or newlines, or as a JSON array. It makes one read-only batch request and returns results in the requested order; an ID absent from the response has `status: not_found`. In 0.1.7, a finished task without an image is marked failed with `error.code: missing_image`, while other tasks retain their results; known public failure codes are reported individually. A pending task remains pending, and final URLs are exposed only for completed tasks. The [batch example](https://raw.githubusercontent.com/AceDataCloud/NanoBananaActivepieces/main/examples/batch-quickstart.json) contains placeholders and an empty connection; replace the IDs before use.

Reference URLs and inline image data are part of the action input and may be retained by your Activepieces flow or run history; protect them accordingly. No paid request was made during source validation.

## Troubleshooting and privacy

| Result | Action |
| --- | --- |
| 401/403 | Recheck raw API key, service entitlement, expiry and both Allowed APIs. |
| 400 | Check the selected model and required inputs against the current API guide. |
| pending | Query the same ID; do not repeat creation. |
| 429 | Reduce concurrency, wait, and inspect history; no automatic paid retry. |
| Failed or missing task | Check task/trace ID and retention in request history. |

Only chosen inputs and your key are sent to `https://api.acedata.cloud`; output removes internal routing and credentials. HTTPS certificates are verified; HTTPS proxy configuration is not supported. Prices and billing are in Credits; do not equate Credits with USD.

## Development

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm test
npm pack --dry-run
```

Uses the pinned existing [Ace NanoBanana Dify contract](https://github.com/AceDataCloud/NanoBananaDify) as a mapping reference, not as publication proof. Source: https://github.com/AceDataCloud/NanoBananaActivepieces · Support: https://github.com/AceDataCloud/NanoBananaActivepieces/issues · dev@acedata.cloud · MIT.
