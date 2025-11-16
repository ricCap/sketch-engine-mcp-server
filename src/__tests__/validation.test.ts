import { describe, it, expect } from '@jest/globals';
import { z } from 'zod';

// Import the CQLQuerySchema - we'll need to export it from index.ts
// For now, we'll recreate it here for testing
const CQLQuerySchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  q: z.string().optional().describe("CQL query string"),
  json: z.string().optional().describe("JSON parameter for complex queries"),
  pagesize: z.number().optional().default(40).describe("Number of concordance lines to return"),
  usesubcorp: z.string().optional().describe("Name of subcorpus"),
  attrs: z.string().optional().describe("Positional attributes to display"),
  refs: z.string().optional().describe("Structural attributes (metadata) to display"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
}).refine(data => (data.q && !data.json) || (!data.q && data.json), {
  message: "Exactly one of 'q' or 'json' must be provided (not both, not neither)",
});

describe('CQL Query Schema Validation', () => {
  describe('Mutual Exclusivity of q and json', () => {
    it('should accept query with only q parameter', () => {
      const validParams = {
        corpname: 'test-corpus',
        q: '[lemma="run"]'
      };

      const result = CQLQuerySchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.q).toBe('[lemma="run"]');
        expect(result.data.json).toBeUndefined();
      }
    });

    it('should accept query with only json parameter', () => {
      const validParams = {
        corpname: 'test-corpus',
        json: '{"q": "[lemma=\\"run\\"]"}'
      };

      const result = CQLQuerySchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.json).toBe('{"q": "[lemma=\\"run\\"]"}');
        expect(result.data.q).toBeUndefined();
      }
    });

    it('should reject query with both q and json parameters', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        q: '[lemma="run"]',
        json: '{"q": "[lemma=\\"run\\"]"}'
      };

      const result = CQLQuerySchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Exactly one of 'q' or 'json' must be provided");
      }
    });

    it('should reject query with neither q nor json parameters', () => {
      const invalidParams = {
        corpname: 'test-corpus'
      };

      const result = CQLQuerySchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Exactly one of 'q' or 'json' must be provided");
      }
    });
  });

  describe('Optional Parameters', () => {
    it('should accept all optional parameters', () => {
      const validParams = {
        corpname: 'test-corpus',
        q: '[lemma="run"]',
        pagesize: 20,
        usesubcorp: 'test-subcorp',
        attrs: 'word,lemma,tag',
        refs: 'doc.id',
        format: 'json' as const
      };

      const result = CQLQuerySchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.pagesize).toBe(20);
        expect(result.data.usesubcorp).toBe('test-subcorp');
        expect(result.data.attrs).toBe('word,lemma,tag');
        expect(result.data.refs).toBe('doc.id');
      }
    });

    it('should apply default values for pagesize and format', () => {
      const validParams = {
        corpname: 'test-corpus',
        q: '[lemma="run"]'
      };

      const result = CQLQuerySchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.pagesize).toBe(40);
        expect(result.data.format).toBe('json');
      }
    });

    it('should validate format enum values', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        q: '[lemma="run"]',
        format: 'invalid'
      };

      const result = CQLQuerySchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });
  });

  describe('Required Parameters', () => {
    it('should require corpname parameter', () => {
      const invalidParams = {
        q: '[lemma="run"]'
      };

      const result = CQLQuerySchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        const corporateIssue = result.error.issues.find(issue =>
          issue.path.includes('corpname')
        );
        expect(corporateIssue).toBeDefined();
      }
    });
  });

  describe('Complex CQL Queries', () => {
    it('should accept various CQL query patterns', () => {
      const queries = [
        '[lemma="run"]',
        '[word="the"]',
        '[tag="NN.*"]',
        '[lemma="get" & tag="V.*"]',
        '[word="data"][tag="NN"]',
        '([lemma="big"] | [lemma="large"]) [lemma="data"]'
      ];

      queries.forEach(query => {
        const params = {
          corpname: 'test-corpus',
          q: query
        };

        const result = CQLQuerySchema.safeParse(params);
        expect(result.success).toBe(true);
      });
    });

    it('should accept JSON format queries', () => {
      const jsonQueries = [
        '{"q": "[lemma=\\"run\\"]"}',
        '{"q": "[word=\\"test\\"]", "pagesize": 50}',
        '{"queries": [{"q": "[lemma=\\"run\\"]"}]}'
      ];

      jsonQueries.forEach(json => {
        const params = {
          corpname: 'test-corpus',
          json: json
        };

        const result = CQLQuerySchema.safeParse(params);
        expect(result.success).toBe(true);
      });
    });
  });
});
