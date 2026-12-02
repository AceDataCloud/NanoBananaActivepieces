const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const expected = require(path.resolve('package.json'));
const root = path.join(process.argv[2], 'node_modules', expected.name);
const installed = require(path.join(root, 'package.json'));
if (installed.name !== expected.name || installed.version !== expected.version) throw new Error('Unexpected installed package.');
if ('@activepieces/pieces-common' in installed.dependencies) throw new Error('Unneeded HTTP package remains a direct dependency.');
const fromPiece = createRequire(path.join(root, 'package.json'));
const frameworkVersion = fromPiece('@activepieces/pieces-framework/package.json').version;
const ajvPath = fromPiece.resolve('ajv/package.json');
const ajvVersion = require(ajvPath).version;
const fastUriVersion = createRequire(ajvPath)('fast-uri/package.json').version;
const [major, minor, patch] = fastUriVersion.split('.').map(Number);
if (ajvVersion !== '8.20.0' || major < 3 || (major === 3 && (minor < 1 || (minor === 1 && patch < 9)))) throw new Error('Consumer did not resolve the expected patched validation dependencies.');

const piece = Object.values(require(root)).find(value => value && typeof value.getAction === 'function');
if (!piece) throw new Error('Installed package has no loadable Piece.');
const examples = fs.readdirSync(path.join(root, 'examples')).filter(name => name.endsWith('.json'));
const templates = examples.map(example => {
  const flow = JSON.parse(fs.readFileSync(path.join(root, 'examples', example), 'utf8'));
  const actions = [];
  for (let step = flow.flows[0].trigger.nextAction; step; step = step.nextAction) {
    if (!piece.getAction(step.settings.actionName)) throw new Error('Template action is not installed.');
    if (step.settings.pieceVersion !== installed.version || step.settings.input.auth !== '' ||
        step.settings.errorHandlingOptions.retryOnFailure.value !== false) throw new Error('Unsafe or stale template.');
    actions.push({ action: step.settings.actionName, input_names: Object.keys(step.settings.input) });
  }
  if (example === 'batch-quickstart.json') {
    if (actions.length !== 1 || actions[0].action !== 'nano_banana_tasks_retrieve_batch') throw new Error('Invalid batch example.');
  } else {
    if (actions.length !== 2 || actions[1].action !== 'nano_banana_task_retrieve') throw new Error('Expected one submission and one lookup.');
    if (flow.flows[0].trigger.nextAction.nextAction.settings.input.task_id !== "{{step_1['output']['task_id']}}") throw new Error('Same-task mapping was not retained.');
  }
  return { example, actions };
});
if (templates.length !== 3) throw new Error('Expected three credential-free examples.');
const result = { dependency_versions: { activepieces_framework: frameworkVersion, ajv: ajvVersion, fast_uri: fastUriVersion }, unneeded_pieces_common_direct_dependency: false, package: installed.name, version: installed.version, display_name: piece.metadata().displayName, templates, ordinary_public_npm_install: true, template_same_task_mapping: true, empty_connections: true, paid_API_calls: 0, limitation: 'Fresh public npm consumer, not Activepieces CE server or official shared catalog.' };
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/public-npm-consumer.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result));
