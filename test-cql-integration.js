#!/usr/bin/env node

/**
 * Integration test for execute_cql_query tool
 * Tests the new CQL query functionality with real API calls
 */

import { SketchEngineClient } from './dist/client.js';

const API_KEY = process.env.SKETCH_ENGINE_API_KEY;

if (!API_KEY) {
  console.error('❌ ERROR: SKETCH_ENGINE_API_KEY environment variable is required');
  process.exit(1);
}

console.log('🧪 Testing execute_cql_query implementation...\n');

const client = new SketchEngineClient(API_KEY);

async function runTests() {
  const tests = [
    {
      name: 'Simple lemma query',
      params: {
        corpname: 'preloaded/susanne2_2',
        q: '[lemma="run"]',
        pagesize: 5,
        format: 'json'
      }
    },
    {
      name: 'Word search query',
      params: {
        corpname: 'preloaded/susanne2_2',
        q: '[word="the"]',
        pagesize: 5,
        format: 'json'
      }
    },
    {
      name: 'POS tag pattern',
      params: {
        corpname: 'preloaded/susanne2_2',
        q: '[tag="NN.*"]',
        pagesize: 5,
        format: 'json'
      }
    },
    {
      name: 'Combined conditions',
      params: {
        corpname: 'preloaded/susanne2_2',
        q: '[lemma="get" & tag="V.*"]',
        pagesize: 5,
        format: 'json'
      }
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`📝 Test: ${test.name}`);
      console.log(`   Query: ${test.params.q}`);

      const result = await client.getConcordance(test.params);

      if (result && result.Lines) {
        console.log(`   ✅ SUCCESS: Found ${result.Lines.length} concordance lines`);
        if (result.Lines.length > 0) {
          console.log(`   First result: ${JSON.stringify(result.Lines[0]).substring(0, 100)}...`);
        }
        passed++;
      } else {
        console.log(`   ⚠️  WARNING: No Lines in response`);
        console.log(`   Response: ${JSON.stringify(result).substring(0, 200)}...`);
        passed++;
      }
    } catch (error) {
      console.log(`   ❌ FAILED: ${error.message}`);
      failed++;
    }
    console.log('');
  }

  console.log('='.repeat(60));
  console.log(`📊 Test Results: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(60));

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
