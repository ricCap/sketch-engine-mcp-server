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

// WordSketchDiff Schema for testing
const WordSketchDiffSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  lemma: z.string().describe("First lemma to compare"),
  lemma_2: z.string().describe("Second lemma to compare"),
  lpos: z.string().optional().describe("Part of speech filter (e.g., 'n' for noun, 'v' for verb)"),
  diff_by: z.enum(["lemma", "word form", "subcorpus"]).optional().describe("Comparison mode: 'lemma' compares two lemmas, 'word form' compares word forms of same lemma, 'subcorpus' compares same lemma in different subcorpora"),
  wordform1: z.string().optional().describe("First word form to compare (requires diff_by='word form')"),
  wordform2: z.string().optional().describe("Second word form to compare (requires diff_by='word form')"),
  subcorp1: z.string().optional().describe("First subcorpus name (requires diff_by='subcorpus')"),
  subcorp2: z.string().optional().describe("Second subcorpus name (requires diff_by='subcorpus')"),
  minfreq: z.number().optional().describe("Minimum frequency threshold for collocations"),
  maxcommon: z.number().optional().describe("Maximum number of common collocations to show"),
  maxexclusive: z.number().optional().describe("Maximum number of exclusive collocations per word"),
  separate_blocks: z.boolean().optional().describe("Separate collocations into blocks by grammatical relation"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
}).refine(
  data => {
    if (data.diff_by === 'word form') {
      return data.wordform1 && data.wordform2;
    }
    if (data.diff_by === 'subcorpus') {
      return data.subcorp1 && data.subcorp2;
    }
    return true;
  },
  {
    message: "When diff_by='word form', both wordform1 and wordform2 are required. When diff_by='subcorpus', both subcorp1 and subcorp2 are required.",
  }
);

describe('Word Sketch Diff Schema Validation', () => {
  describe('Comparison Modes', () => {
    it('should accept default lemma comparison mode', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'happy',
        lemma_2: 'sad'
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.lemma).toBe('happy');
        expect(result.data.lemma_2).toBe('sad');
        expect(result.data.diff_by).toBeUndefined();
      }
    });

    it('should accept explicit lemma comparison mode', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'happy',
        lemma_2: 'sad',
        diff_by: 'lemma' as const
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.diff_by).toBe('lemma');
      }
    });

    it('should accept word form comparison with required parameters', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'run',
        lemma_2: 'run',
        diff_by: 'word form' as const,
        wordform1: 'run',
        wordform2: 'running'
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.diff_by).toBe('word form');
        expect(result.data.wordform1).toBe('run');
        expect(result.data.wordform2).toBe('running');
      }
    });

    it('should accept subcorpus comparison with required parameters', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'data',
        lemma_2: 'data',
        diff_by: 'subcorpus' as const,
        subcorp1: 'news',
        subcorp2: 'academic'
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.diff_by).toBe('subcorpus');
        expect(result.data.subcorp1).toBe('news');
        expect(result.data.subcorp2).toBe('academic');
      }
    });
  });

  describe('Parameter Dependencies', () => {
    it('should reject word form mode without wordform1', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'run',
        lemma_2: 'run',
        diff_by: 'word form' as const,
        wordform2: 'running'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='word form'");
        expect(result.error.issues[0].message).toContain("wordform1 and wordform2 are required");
      }
    });

    it('should reject word form mode without wordform2', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'run',
        lemma_2: 'run',
        diff_by: 'word form' as const,
        wordform1: 'run'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='word form'");
        expect(result.error.issues[0].message).toContain("wordform1 and wordform2 are required");
      }
    });

    it('should reject word form mode without both wordform parameters', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'run',
        lemma_2: 'run',
        diff_by: 'word form' as const
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='word form'");
      }
    });

    it('should reject subcorpus mode without subcorp1', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'data',
        lemma_2: 'data',
        diff_by: 'subcorpus' as const,
        subcorp2: 'academic'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='subcorpus'");
        expect(result.error.issues[0].message).toContain("subcorp1 and subcorp2 are required");
      }
    });

    it('should reject subcorpus mode without subcorp2', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'data',
        lemma_2: 'data',
        diff_by: 'subcorpus' as const,
        subcorp1: 'news'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='subcorpus'");
        expect(result.error.issues[0].message).toContain("subcorp1 and subcorp2 are required");
      }
    });

    it('should reject subcorpus mode without both subcorpus parameters', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'data',
        lemma_2: 'data',
        diff_by: 'subcorpus' as const
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("When diff_by='subcorpus'");
      }
    });
  });

  describe('Optional Parameters', () => {
    it('should accept all optional parameters', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'happy',
        lemma_2: 'sad',
        lpos: 'adj',
        minfreq: 5,
        maxcommon: 10,
        maxexclusive: 20,
        separate_blocks: true,
        format: 'json' as const
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.lpos).toBe('adj');
        expect(result.data.minfreq).toBe(5);
        expect(result.data.maxcommon).toBe(10);
        expect(result.data.maxexclusive).toBe(20);
        expect(result.data.separate_blocks).toBe(true);
      }
    });

    it('should apply default format value', () => {
      const validParams = {
        corpname: 'test-corpus',
        lemma: 'happy',
        lemma_2: 'sad'
      };

      const result = WordSketchDiffSchema.safeParse(validParams);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.format).toBe('json');
      }
    });

    it('should validate format enum values', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'happy',
        lemma_2: 'sad',
        format: 'invalid'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });
  });

  describe('Required Parameters', () => {
    it('should require corpname parameter', () => {
      const invalidParams = {
        lemma: 'happy',
        lemma_2: 'sad'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        const corpnameIssue = result.error.issues.find(issue =>
          issue.path.includes('corpname')
        );
        expect(corpnameIssue).toBeDefined();
      }
    });

    it('should require lemma parameter', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma_2: 'sad'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        const lemmaIssue = result.error.issues.find(issue =>
          issue.path.includes('lemma')
        );
        expect(lemmaIssue).toBeDefined();
      }
    });

    it('should require lemma_2 parameter', () => {
      const invalidParams = {
        corpname: 'test-corpus',
        lemma: 'happy'
      };

      const result = WordSketchDiffSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
      if (!result.success) {
        const lemma2Issue = result.error.issues.find(issue =>
          issue.path.includes('lemma_2')
        );
        expect(lemma2Issue).toBeDefined();
      }
    });
  });

  describe('Part of Speech Filter', () => {
    it('should accept common POS tags', () => {
      const posTags = ['n', 'v', 'adj', 'adv', 'prep'];

      posTags.forEach(pos => {
        const params = {
          corpname: 'test-corpus',
          lemma: 'test',
          lemma_2: 'example',
          lpos: pos
        };

        const result = WordSketchDiffSchema.safeParse(params);
        expect(result.success).toBe(true);
      });
    });
  });
});
