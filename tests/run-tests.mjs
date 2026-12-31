import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { estimateTokens, estimateCosts, redactSecrets, compressCodeSkeleton, packContextFiles } from '../src/engine.mjs';

const root = path.resolve(import.meta.dirname, '..');

// 1. Token & cost tests
const sample = 'export function add(a: number, b: number): number { return a + b; }';
assert.ok(estimateTokens(sample) >= 10 && estimateTokens(sample) <= 35, 'Token estimate reasonable');
const costs = estimateCosts(sample, { expectedOutputTokens: 1000, cacheHitRatio: 0.5 });
assert.equal(costs.models.length, 12);
assert.ok(costs.models[0].totalCostUsd > 0);
assert.ok(costs.models[0].fitsContext);

// 2. Secret redaction tests
const fakeOpenAi = ['sk', 'proj', '1234567890abcdef1234567890abcdef'].join('-');
const fakeAws = 'AKIA' + 'IOSFODNN7EXAMPLE';
const fakeStripe = ['sk', 'live', '51NxTestSecretKey987654321'].join('_');
const fakeGh = ['ghp', '1234567890abcdef1234567890abcdef1234'].join('_');
const secretSample = `
OPENAI_API_KEY=${fakeOpenAi}
AWS_KEY=${fakeAws}
STRIPE=${fakeStripe}
DB_URL=postgres://user:mySuperSecretPass@db.example.com:5432/app
GH=${fakeGh}
`;
const red = redactSecrets(secretSample);
assert.ok(red.count >= 5, `Expected >=5 secrets, got ${red.count}`);
assert.ok(!red.redacted.includes(fakeAws));
assert.ok(!red.redacted.includes('mySuperSecretPass'));
assert.ok(!red.redacted.includes(fakeStripe));

// 3. Skeleton compression tests (TS + Python)
const tsCode = `
// Big comment block
export interface User { id: string; name: string; }
export class UserService {
  /** verbose docstring */
  async fetchUsers(limit: number): Promise<User[]> {
    const out: User[] = [];
    for (let i = 0; i < limit; i++) {
      console.log('fetching', i);
      out.push({ id: String(i), name: 'User ' + i });
    }
    return out;
  }
}
`;
const tsComp = compressCodeSkeleton(tsCode, 'user-service.ts');
assert.ok(tsComp.compressed.includes('export class UserService'));
assert.ok(tsComp.compressed.includes('async fetchUsers(limit: number): Promise<User[]>'));
assert.ok(tsComp.compressedTokens < tsComp.originalTokens, 'TS skeleton should save tokens');

const pyCode = `
# Helper module
class TaxEngine:
    """Computes Romania 2027 taxes."""
    def calculate(self, gross: float) -> float:
        """Detailed formula."""
        a = gross * 0.10
        b = gross * 0.25
        c = a + b
        return gross - c
`;
const pyComp = compressCodeSkeleton(pyCode, 'tax.py');
assert.ok(pyComp.compressed.includes('def calculate(self, gross: float) -> float:'));
assert.ok(pyComp.compressedTokens < pyComp.originalTokens, 'Python skeleton should save tokens');

// 4. Context packer test
const packed = packContextFiles(
  [
    { path: 'a.ts', content: tsCode },
    { path: 'secrets.env', content: secretSample },
  ],
  { maxTokens: 500, redact: true, compress: 'always', format: 'xml' }
);
assert.equal(packed.includedCount, 2);
assert.ok(packed.secretsRedacted >= 5);
assert.ok(packed.output.includes('<repository_context'));
assert.ok(!packed.output.includes('AKIAIOSFODNN7EXAMPLE'));

// 5. MCP Server stdio JSON-RPC handshake + tools/list + tools/call test
const rpcInput = [
  JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } } }),
  JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
  JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
  JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'redact_secrets', arguments: { text: 'key=AKIAIOSFODNN7EXAMPLE' } } }),
  JSON.stringify({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'pack_context', arguments: { directory: path.join(root, 'src'), max_tokens: 10000 } } }),
].join('\n') + '\n';

const mcpRun = spawnSync('node', [path.join(root, 'bin/contextbudget-mcp.mjs')], {
  input: rpcInput,
  encoding: 'utf8',
});
assert.equal(mcpRun.status, 0, `MCP exited with ${mcpRun.status}: ${mcpRun.stderr}`);
const responses = mcpRun.stdout.trim().split('\n').map((l) => JSON.parse(l));
assert.equal(responses.length, 4);
assert.equal(responses[0].result.serverInfo.name, 'contextbudget-mcp');
assert.equal(responses[1].result.tools.length, 4);
const redPayload = JSON.parse(responses[2].result.content[0].text);
assert.equal(redPayload.count, 1);
const packPayload = JSON.parse(responses[3].result.content[0].text);
assert.ok(packPayload.includedCount >= 1);

// 6. CLI smoke test
const cliOut = execFileSync('node', [path.join(root, 'bin/contextbudget.mjs'), 'cost', path.join(root, 'package.json')], { encoding: 'utf8' });
assert.ok(cliOut.includes('Claude Sonnet 4.5'));

console.log('ALL CONTEXTBUDGET TESTS PASSED! (Engine + CLI + MCP stdio JSON-RPC)');
