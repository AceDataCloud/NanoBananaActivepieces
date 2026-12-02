<!-- Generated from README.md by AceDataCloud/Index plans/plugin-readme-audit/render_channel_readmes.py. -->

# Nano Banana for Activepieces

Create Nano Banana images with Ace Data Cloud, then query the **same task ID**. This is an independent Ace integration, not an official Nano Banana product. [中文指南](../README.zh-CN.md)

**Release state (2026-10-19):** [`@acedatacloud/piece-nano-banana@0.1.0`](https://www.npmjs.com/package/@acedatacloud/piece-nano-banana/v/0.1.0) is published with provenance. Its public registry artifact and clean npm installation were verified. All seven Ace Pieces, including Nano Banana, also passed registry installation and credential-free quickstart import in official CE 0.92.3 ([validation receipt](https://github.com/AceDataCloud/SunoActivepieces/actions/runs/39173846837)), using server APIs without keys or action execution. Shared-catalog acceptance is still pending: this package is not automatically searchable in every Activepieces instance.

## 1. Install the released package

[Activepieces community publication guide](https://www.activepieces.com/docs/build-pieces/sharing-pieces/community). For Activepieces CE 0.92.2+, a platform administrator uses **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry** and enters `@acedatacloud/piece-nano-banana` with the published version (this release targets `0.1.4`). Once installed, search **Nano Banana** in a flow, confirm the **Nano Banana** name and icon, then choose **Create Nano Banana task** or **Get Nano Banana task**.

![Official Activepieces custom-piece installation dialog](../docs/screenshots/install-piece.png)

The screenshot is an official Activepieces documentation reference retrieved on 2026-10-18; it does not show this candidate installed. UI paths may differ by server version. Current contribution policy pauses unsolicited monorepo PRs; external npm publication is allowed. Official shared-catalog inclusion remains pending.

## 2. Register and obtain the correct API key

1. Register or sign in at [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=github&utm_medium=referral&utm_campaign=evergreen). The page prepares your **General Application** card automatically. If the card has no key, select **Create API Key** first.
2. Use the **General Application** card and confirm your account has **Nano Banana** access. General keys access entitled services; service-specific keys are limited to that service. Check [current pricing](https://platform.acedata.cloud/models?utm_source=github&utm_medium=referral&utm_campaign=evergreen) before running the action. If the General Application balance is low, click **Top Up** on that card.
3. Click the copy button beside **API KEY** (marked **1**), or **Manage Keys** marked **2** to create a dedicated key.

![Copy the API key or open Manage Keys; real redacted screenshot](../docs/screenshots/get-api-key-en.png)

4. For a dedicated key, choose **Manage Keys → Create**, name it `Activepieces Nano Banana`, set expiry and usage limits as needed. If **Allowed APIs** is enabled, include `/nano-banana/images` and `/nano-banana/tasks`. Copy the created key.

![Create a dedicated API key; real redacted screenshot](../docs/screenshots/create-api-key-en.png)

These redacted Ace console screenshots are reused from the fixed source listed in [image provenance](../docs/screenshots/source.json); they are not evidence of a new service request. Paste only the raw key into the Activepieces **Connection → Ace Data Cloud API key** field, without `Bearer `. A `platform-...` management token is not a generation API key. Never include credentials in exported flows.

## 3. First flow and result

1. Import [the credential-free quickstart](../examples/quickstart.json). It has Manual Trigger → Create Nano Banana task → Get Nano Banana task. The target instance also needs official `@activepieces/piece-manual-trigger@0.0.8`.
2. Select your own connection in both actions. Start with model `nano-banana-2-lite` and one image, 1K, 1:1. Review current price; these are sample inputs, not a price guarantee.
3. Run creation **once**, save `task_id`. Lookup maps that output automatically. If `pending`, wait and repeat only **Get Nano Banana task** using the same ID. Keep creation outside repeated polling.
4. Use `media_urls` only after `status=succeeded` and `success=true`; a pending preview is not final. Confirm one creation request and Credits deduction in [request history](https://platform.acedata.cloud/console/usages?utm_source=github&utm_medium=referral&utm_campaign=evergreen). Task lookup does not create another item.

The first version exposes text-to-image only; image editing is not exposed yet. HTTP creation retries and template step retries are disabled. On creation timeout or 5xx inspect history before another submission; the task might already exist. No paid request was made during source validation.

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
