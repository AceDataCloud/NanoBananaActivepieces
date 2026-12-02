import { PieceAuth } from '@activepieces/pieces-framework';
export const pieceAuth = PieceAuth.SecretText({
  displayName: 'Ace Data Cloud API key',
  description: 'Register or sign in at [Applications](https://platform.acedata.cloud/console/applications?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen). On the General Application card, select Create API Key first if no key appears. Then click the copy button beside API KEY. For a separate key, use Manage Keys → Create. Check service access; if restricting Allowed APIs, include /nano-banana/images and /nano-banana/tasks. If the General Application balance is low, click Top Up on that card. Paste only the key, without Bearer.',
  required: true,
});
