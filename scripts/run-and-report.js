#!/usr/bin/env node
import { execSync } from 'child_process';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const reportsDir = join(root, 'reports');
mkdirSync(reportsDir, { recursive: true });

let stdout = '';
try {
  stdout = execSync('npx vitest run --reporter=json 2>/dev/null', {
    cwd: root,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
} catch (err) {
  stdout = (err && err.stdout) || '';
}

let raw;
try {
  raw = JSON.parse(stdout);
} catch {
  raw = { testResults: [] };
}

const tests = (raw.testResults || []).flatMap(suite =>
  (suite.assertionResults || []).map(t => ({
    name: t.fullName || t.title,
    status: t.status === 'passed' ? 'passed' : 'failed',
    duration: t.duration || 0,
    passRate: t.status === 'passed' ? 1.0 : 0.0,
  }))
);

const report = {
  framework: 'vitest',
  timestamp: new Date().toISOString(),
  total: tests.length,
  passed: tests.filter(t => t.status === 'passed').length,
  failed: tests.filter(t => t.status === 'failed').length,
  tests,
};

writeFileSync(join(reportsDir, 'test-results.json'), JSON.stringify(report, null, 2));
console.log('Report written to reports/test-results.json');
console.log(`  Total: ${report.total}, Passed: ${report.passed}, Failed: ${report.failed}`);
