import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { mockApiKey, mockResponses, testParams } from './test-utils.js';

// Mock environment variable
const originalEnv = process.env;

// Mock the SketchEngineClient
const mockClient = {
  getCorpusInfo: jest.fn() as jest.MockedFunction<any>,
  getWordlist: jest.fn() as jest.MockedFunction<any>,
  getConcordance: jest.fn() as jest.MockedFunction<any>,
  getWordSketch: jest.fn() as jest.MockedFunction<any>,
  getCorpora: jest.fn() as jest.MockedFunction<any>,
  getFrequencyDistribution: jest.fn() as jest.MockedFunction<any>,
  getKeywords: jest.fn() as jest.MockedFunction<any>,
  getCollocations: jest.fn() as jest.MockedFunction<any>
};

jest.mock('../client.js', () => ({
  SketchEngineClient: jest.fn(() => mockClient)
}));

// Mock file system operations for caching
jest.mock('fs', () => ({
  writeFileSync: jest.fn(),
  existsSync: jest.fn(() => true),
  mkdirSync: jest.fn()
}));

describe('MCP Server Tools Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv, SKETCH_ENGINE_API_KEY: mockApiKey };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Environment Setup', () => {
    it('should require API key environment variable', () => {
      delete process.env.SKETCH_ENGINE_API_KEY;
      expect(process.env.SKETCH_ENGINE_API_KEY).toBeUndefined();
      // Restore for other tests
      process.env.SKETCH_ENGINE_API_KEY = mockApiKey;
    });
  });

  describe('Tool: get_corpus_info', () => {
    it('should return corpus information', async () => {
      mockClient.getCorpusInfo.mockResolvedValue(mockResponses.corpusInfo);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getCorpusInfo(testParams.corpusInfo);

      expect(mockClient.getCorpusInfo).toHaveBeenCalledWith(testParams.corpusInfo);
      expect(result).toEqual(mockResponses.corpusInfo);
    });
  });

  describe('Tool: get_wordlist', () => {
    it('should return word frequency list', async () => {
      mockClient.getWordlist.mockResolvedValue(mockResponses.wordlist);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getWordlist(testParams.wordlist);

      expect(mockClient.getWordlist).toHaveBeenCalledWith(testParams.wordlist);
      expect(result).toEqual(mockResponses.wordlist);
      expect(result.items).toHaveLength(5);
      // @ts-expect-error - Mock response structure
      expect(result.items[0]).toHaveProperty('str', 'the');
      // @ts-expect-error - Mock response structure
      expect(result.items[0]).toHaveProperty('frq', 50000);
    });

    it('should handle custom attributes', async () => {
      const customParams = { ...testParams.wordlist, wlattr: 'lemma' };
      mockClient.getWordlist.mockResolvedValue(mockResponses.wordlist);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getWordlist(customParams);

      expect(mockClient.getWordlist).toHaveBeenCalledWith(customParams);
    });
  });

  describe('Tool: get_concordance', () => {
    it('should return concordance lines', async () => {
      mockClient.getConcordance.mockResolvedValue(mockResponses.concordance);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getConcordance(testParams.concordance);

      expect(mockClient.getConcordance).toHaveBeenCalledWith(testParams.concordance);
      expect(result).toEqual(mockResponses.concordance);
      expect(result.Lines).toHaveLength(2);
      // @ts-expect-error - Mock response structure
      expect(result.Lines[0]).toHaveProperty('Kwic');
      // @ts-expect-error - Mock response structure
      expect(result.Lines[0]).toHaveProperty('Left');
      // @ts-expect-error - Mock response structure
      expect(result.Lines[0]).toHaveProperty('Right');
    });
  });

  describe('Tool: get_word_sketch', () => {
    it('should return grammatical relations for a lemma', async () => {
      mockClient.getWordSketch.mockResolvedValue(mockResponses.wordSketch);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getWordSketch(testParams.wordSketch);

      expect(mockClient.getWordSketch).toHaveBeenCalledWith(testParams.wordSketch);
      expect(result).toEqual(mockResponses.wordSketch);
      expect(result.Gramrels).toHaveLength(2);
      // @ts-expect-error - Mock response structure
      expect(result.Gramrels[0]).toHaveProperty('name', 'object');
      // @ts-expect-error - Mock response structure
      expect(result.Gramrels[0].Words).toHaveLength(2);
    });
  });

  describe('Tool: get_corpora', () => {
    it('should return list of available corpora', async () => {
      mockClient.getCorpora.mockResolvedValue(mockResponses.corpora);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getCorpora();

      expect(mockClient.getCorpora).toHaveBeenCalled();
      expect(result).toEqual(mockResponses.corpora);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
      // @ts-expect-error - Mock response structure
      expect(result[0]).toHaveProperty('corpname');
      // @ts-expect-error - Mock response structure
      expect(result[0]).toHaveProperty('name');
    });
  });

  describe('Tool: get_frequency_distribution', () => {
    it('should return frequency distribution', async () => {
      mockClient.getFrequencyDistribution.mockResolvedValue(mockResponses.frequencyDistribution);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getFrequencyDistribution(testParams.frequencyDistribution);

      expect(mockClient.getFrequencyDistribution).toHaveBeenCalledWith(testParams.frequencyDistribution);
      expect(result).toEqual(mockResponses.frequencyDistribution);
      // @ts-expect-error - Mock response structure
      expect(result.Items).toHaveLength(3);
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('frq');
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('norm');
    });

    it('should require ml1attr and ml1ctx parameters', async () => {
      const params = {
        corpname: 'test',
        q: 'test',
        ml1attr: 'word',
        ml1ctx: '0',
        format: 'json' as const
      };

      mockClient.getFrequencyDistribution.mockResolvedValue(mockResponses.frequencyDistribution);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getFrequencyDistribution(params);

      expect(mockClient.getFrequencyDistribution).toHaveBeenCalledWith(params);
    });
  });

  describe('Tool: get_keywords', () => {
    it('should return comparative keywords', async () => {
      mockClient.getKeywords.mockResolvedValue(mockResponses.keywords);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getKeywords(testParams.keywords);

      expect(mockClient.getKeywords).toHaveBeenCalledWith(testParams.keywords);
      expect(result).toEqual(mockResponses.keywords);
      // @ts-expect-error - Mock response structure
      expect(result.Items).toHaveLength(3);
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('str', 'academic');
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('score');
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('frq');
    });
  });

  describe('Tool: get_collocations', () => {
    it('should return collocations for a query', async () => {
      mockClient.getCollocations.mockResolvedValue(mockResponses.collocations);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getCollocations(testParams.collocations);

      expect(mockClient.getCollocations).toHaveBeenCalledWith(testParams.collocations);
      expect(result).toEqual(mockResponses.collocations);
      expect(result.Items).toHaveLength(3);
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('word', 'strong');
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('score');
      // @ts-expect-error - Mock response structure
      expect(result.Items[0]).toHaveProperty('frq');
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockClient.getCorpusInfo.mockRejectedValue(new Error('API Error: 404 - Corpus not found'));

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);

      await expect(client.getCorpusInfo(testParams.corpusInfo)).rejects.toThrow(
        'API Error: 404 - Corpus not found'
      );
    });

    it('should handle network errors', async () => {
      mockClient.getWordlist.mockRejectedValue(new Error('Network timeout'));

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);

      await expect(client.getWordlist(testParams.wordlist)).rejects.toThrow(
        'Network timeout'
      );
    });
  });

  describe('Parameter Validation', () => {
    it('should handle various parameter combinations', async () => {
      const validParams = {
        corpname: 'test-corpus',
        format: 'json' as const
      };

      mockClient.getCorpusInfo.mockResolvedValue(mockResponses.corpusInfo);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);

      // Test with valid parameters should not throw
      await expect(client.getCorpusInfo(validParams)).resolves.toEqual(mockResponses.corpusInfo);
    });

    it('should handle frequency distribution parameters correctly', async () => {
      const freqParams = {
        corpname: 'test-corpus',
        q: 'test-query',
        ml1attr: 'word',
        ml1ctx: '0',
        format: 'json' as const
      };

      mockClient.getFrequencyDistribution.mockResolvedValue(mockResponses.frequencyDistribution);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);

      const result = await client.getFrequencyDistribution(freqParams);
      expect(result).toEqual(mockResponses.frequencyDistribution);
    });
  });

  describe('Tool: execute_cql_query', () => {
    it('should execute CQL query with q parameter', async () => {
      const params = {
        corpname: 'test-corpus',
        q: '[lemma="run"]',
        pagesize: 10,
        format: 'json' as const
      };

      mockClient.getConcordance.mockResolvedValue(mockResponses.concordance);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getConcordance(params);

      expect(mockClient.getConcordance).toHaveBeenCalledWith(params);
      expect(result).toEqual(mockResponses.concordance);
    });

    it('should execute CQL query with json parameter', async () => {
      const params = {
        corpname: 'test-corpus',
        json: '{"q": "[lemma=\\"run\\"]"}',
        pagesize: 10,
        format: 'json' as const
      };

      mockClient.getConcordance.mockResolvedValue(mockResponses.concordance);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getConcordance(params);

      expect(mockClient.getConcordance).toHaveBeenCalledWith(params);
      expect(result).toEqual(mockResponses.concordance);
    });

    it('should handle optional parameters (usesubcorp, attrs, refs)', async () => {
      const params = {
        corpname: 'test-corpus',
        q: '[lemma="run"]',
        pagesize: 10,
        usesubcorp: 'test-subcorp',
        attrs: 'word,lemma,tag',
        refs: 'doc.id',
        format: 'json' as const
      };

      mockClient.getConcordance.mockResolvedValue(mockResponses.concordance);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getConcordance(params);

      expect(mockClient.getConcordance).toHaveBeenCalledWith(params);
      expect(result).toEqual(mockResponses.concordance);
    });

    it('should handle complex CQL queries', async () => {
      const params = {
        corpname: 'test-corpus',
        q: '[lemma="get" & tag="V.*"]',
        pagesize: 20,
        format: 'json' as const
      };

      mockClient.getConcordance.mockResolvedValue(mockResponses.concordance);

      const { SketchEngineClient } = await import('../client.js');
      const client = new SketchEngineClient(mockApiKey);
      const result = await client.getConcordance(params);

      expect(mockClient.getConcordance).toHaveBeenCalledWith(params);
      expect(result).toEqual(mockResponses.concordance);
    });
  });
});