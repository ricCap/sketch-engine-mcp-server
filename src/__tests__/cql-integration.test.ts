import { describe, it, expect, beforeAll } from '@jest/globals';
import { SketchEngineClient } from '../client.js';

const API_KEY = process.env.SKETCH_ENGINE_API_KEY;

describe('CQL Query Integration Tests', () => {
  let client: SketchEngineClient;

  beforeAll(() => {
    if (!API_KEY) {
      console.log('⚠️  Skipping integration tests - SKETCH_ENGINE_API_KEY not set');
    } else {
      client = new SketchEngineClient(API_KEY);
    }
  });

  describe('execute_cql_query tool', () => {
    it('should execute simple lemma query', async () => {
      if (!API_KEY) {
        console.log('   ⏭️  Skipped - no API key');
        return;
      }
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[lemma="run"]',
        pagesize: 5,
        format: 'json' as const
      };

      const result = await client.getConcordance(params);

      expect(result).toBeDefined();
      expect(result.Lines).toBeDefined();
      expect(Array.isArray(result.Lines)).toBe(true);
      if (result.Lines && result.Lines.length > 0) {
        expect(result.Lines.length).toBeGreaterThan(0);
        expect(result.Lines.length).toBeLessThanOrEqual(5);
      }
    }, 10000);

    it('should execute word search query', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[word="the"]',
        pagesize: 5,
        format: 'json' as const
      };

      const result = await client.getConcordance(params);

      expect(result).toBeDefined();
      expect(result.Lines).toBeDefined();
      expect(Array.isArray(result.Lines)).toBe(true);
    }, 10000);

    it('should execute POS tag pattern query', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[tag="NN.*"]',
        pagesize: 5,
        format: 'json' as const
      };

      const result = await client.getConcordance(params);

      expect(result).toBeDefined();
      expect(result.Lines).toBeDefined();
      expect(Array.isArray(result.Lines)).toBe(true);
    }, 10000);

    it('should execute combined conditions query', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[lemma="get" & tag="V.*"]',
        pagesize: 5,
        format: 'json' as const
      };

      const result = await client.getConcordance(params);

      expect(result).toBeDefined();
      expect(result.Lines).toBeDefined();
      expect(Array.isArray(result.Lines)).toBe(true);
    }, 10000);

    it('should handle optional parameters (attrs, refs, usesubcorp)', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[lemma="run"]',
        pagesize: 5,
        attrs: 'word,lemma',
        format: 'json' as const
      };

      const result = await client.getConcordance(params);

      expect(result).toBeDefined();
      expect(result.Lines).toBeDefined();
    }, 10000);
  });

  describe('Error Handling', () => {
    it('should handle invalid corpus name', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'invalid/corpus/name',
        q: '[lemma="test"]',
        pagesize: 5,
        format: 'json' as const
      };

      await expect(client.getConcordance(params)).rejects.toThrow();
    }, 10000);

    it('should handle invalid CQL syntax', async () => {
      if (!API_KEY) return;
      const params = {
        corpname: 'preloaded/susanne2_2',
        q: '[invalid syntax',
        pagesize: 5,
        format: 'json' as const
      };

      await expect(client.getConcordance(params)).rejects.toThrow();
    }, 10000);
  });
});
