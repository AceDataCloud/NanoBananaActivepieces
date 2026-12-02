import { createAction, Property } from '@activepieces/pieces-framework';
import { pieceAuth } from './auth';
import { invoke } from './client';

const model = Property.StaticDropdown({
  displayName: 'Model', description: 'Model and official variants may have different prices. Check current pricing before submission.',
  required: true, defaultValue: 'nano-banana-2-lite', options: { options: [
    { label: 'Nano Banana', value: 'nano-banana' },
    { label: 'Nano Banana 2 Lite', value: 'nano-banana-2-lite' },
    { label: 'Nano Banana 2', value: 'nano-banana-2' },
    { label: 'Nano Banana 2.1', value: 'nano-banana-2.1' },
    { label: 'Nano Banana Pro', value: 'nano-banana-pro' },
    { label: 'Nano Banana Official', value: 'nano-banana:official' },
    { label: 'Nano Banana 2 Lite Official', value: 'nano-banana-2-lite:official' },
    { label: 'Nano Banana 2 Official', value: 'nano-banana-2:official' },
    { label: 'Nano Banana Pro Official', value: 'nano-banana-pro:official' },
  ] },
});
const prompt = Property.LongText({ displayName: 'Image description', required: true });
const count = Property.Number({ displayName: 'Image count', description: '1–4 images; each successful image can incur a charge.', required: true, defaultValue: 1 });
const resolution = Property.StaticDropdown({
  displayName: 'Resolution', description: 'Nano Banana and Nano Banana 2 Lite support 1K only; resolution changes cost.',
  required: true, defaultValue: '1K', options: { options: ['1K', '2K', '4K'].map(value => ({ label: value, value })) },
});
const ratios = ['auto', '1:1', '3:2', '2:3', '16:9', '9:16', '4:3', '3:4'].map(value => ({ label: value, value }));

export const generate = createAction({
  name: 'nano_banana_generate_image', displayName: 'Create Nano Banana task',
  description: 'Create once; then query the same task ID until complete. Each creation may be billable.', auth: pieceAuth,
  props: {
    model, prompt, count, resolution,
    aspect_ratio: Property.StaticDropdown({ displayName: 'Aspect ratio', description: 'Output image shape.',
      required: true, defaultValue: '1:1', options: { options: ratios } }),
  },
  async run(context) { return invoke('nano_banana_generate_image', context.propsValue, context.auth.secret_text); },
});

export const edit = createAction({
  name: 'nano_banana_edit_image', displayName: 'Edit Nano Banana image',
  description: 'Submit one image edit or combination and query its original task ID.', auth: pieceAuth,
  props: {
    model, prompt,
    image_urls: Property.LongText({ displayName: 'Reference images', required: true,
      description: 'HTTP(S) URLs or Base64 image data URLs, one per line or a JSON array. Each image must be at most 10 MB. Use only material you are authorized to edit.' }),
    count, resolution,
    aspect_ratio: Property.StaticDropdown({ displayName: 'Aspect ratio', required: false,
      description: 'Optional; leave empty to preserve the closest supported ratio of the first reference image.', options: { options: ratios } }),
  },
  async run(context) { return invoke('nano_banana_edit_image', context.propsValue, context.auth.secret_text); },
});

export const getTask = createAction({
  name: 'nano_banana_task_retrieve', displayName: 'Get Nano Banana task', description: 'Read one existing task ID. Pending previews are not final media.', auth: pieceAuth,
  props: { task_id: Property.ShortText({displayName:'Task ID',description:'Map the task_id from creation or edit; do not rerun submission while polling.',required:true}), wait_seconds:Property.Number({displayName:'Wait up to seconds',description:'0 reads once; up to 240 waits for the same task.',required:false,defaultValue:0}) },
  async run(context) { return invoke('nano_banana_task_retrieve',context.propsValue,context.auth.secret_text); },
});

export const getTasks = createAction({
  name: 'nano_banana_tasks_retrieve_batch', displayName: 'Get Nano Banana tasks',
  description: 'Read up to 50 existing task IDs in one request. Missing tasks are identified individually.', auth: pieceAuth,
  props: { ids: Property.LongText({ displayName: 'Task IDs', required: true,
    description: '1–50 original task IDs, one per line, comma-separated, or a JSON array.' }) },
  async run(context) { return invoke('nano_banana_tasks_retrieve_batch', context.propsValue, context.auth.secret_text); },
});
