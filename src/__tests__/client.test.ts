import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { SketchEngineClient } from '../client.js';
import { mockApiKey, mockResponses, testParams } from './test-utils.js';

// Mock the openapi-fetch module
const mockClient = {
  GET: jest.fn() as jest.MockedFunction<any>
};

// Mock createClient from openapi-fetch
jest.mock('openapi-fetch', () => ({
  __esModule: true,
  default: () => mockClient
}));

describe('SketchEngineClient', () => {
  let client: SketchEngineClient;

  beforeEach(() => {
    jest.clearAllMocks();
    client = new SketchEngineClient(mockApiKey);
  });

  describe('constructor', () => {
    it('should create client with correct API key', () => {
      expect(client).toBeDefined();
    });
  });

  describe('getCorpusInfo', () => {
    it('should fetch corpus info successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.corpusInfo,
        error: undefined
      });

      const result = await client.getCorpusInfo(testParams.corpusInfo);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/corp_info', {
        params: { query: testParams.corpusInfo }
      });
      expect(result).toEqual(mockResponses.corpusInfo);
    });

    it('should throw error when API returns error', async () => {
      const errorMessage = 'Corpus not found';
      mockClient.GET.mockResolvedValue({
        data: undefined,
        error: errorMessage
      });

      await expect(client.getCorpusInfo(testParams.corpusInfo)).rejects.toThrow(
        `API Error: ${errorMessage}`
      );
    });
  });

  describe('getWordlist', () => {
    it('should fetch wordlist successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.wordlist,
        error: undefined
      });

      const result = await client.getWordlist(testParams.wordlist);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/wordlist', {
        params: { query: testParams.wordlist }
      });
      expect(result).toEqual(mockResponses.wordlist);
    });

    it('should handle API error', async () => {
      mockClient.GET.mockResolvedValue({
        data: undefined,
        error: 'Invalid attribute'
      });

      await expect(client.getWordlist(testParams.wordlist)).rejects.toThrow(
        'API Error: Invalid attribute'
      );
    });
  });

  describe('getConcordance', () => {
    it('should fetch concordance lines successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.concordance,
        error: undefined
      });

      const result = await client.getConcordance(testParams.concordance);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/concordance', {
        params: { query: { ...testParams.concordance, action: "concordance" } }
      });
      expect(result).toEqual(mockResponses.concordance);
    });
  });

  describe('getWordSketch', () => {
    it('should fetch word sketch successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.wordSketch,
        error: undefined
      });

      const result = await client.getWordSketch(testParams.wordSketch);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/wsketch', {
        params: { query: testParams.wordSketch }
      });
      expect(result).toEqual(mockResponses.wordSketch);
    });
  });

  describe('getCorpora', () => {
    it('should fetch corpora list successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.corpora,
        error: undefined
      });

      const result = await client.getCorpora();

      expect(mockClient.GET).toHaveBeenCalledWith('/ca/api/corpora');
      expect(result).toEqual(mockResponses.corpora);
    });
  });

  describe('getFrequencyDistribution', () => {
    it('should fetch frequency distribution successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.frequencyDistribution,
        error: undefined
      });

      const result = await client.getFrequencyDistribution(testParams.frequencyDistribution);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/freqml', {
        params: { query: testParams.frequencyDistribution }
      });
      expect(result).toEqual(mockResponses.frequencyDistribution);
    });
  });

  describe('getKeywords', () => {
    it('should fetch keywords successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.keywords,
        error: undefined
      });

      const result = await client.getKeywords(testParams.keywords);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/extract_keywords', {
        params: { query: testParams.keywords }
      });
      expect(result).toEqual(mockResponses.keywords);
    });
  });

  describe('getCollocations', () => {
    it('should fetch collocations successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.collocations,
        error: undefined
      });

      const result = await client.getCollocations(testParams.collocations);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/collx', {
        params: { query: testParams.collocations }
      });
      expect(result).toEqual(mockResponses.collocations);
    });
  });

  describe('getWordSketchDiff', () => {
    it('should fetch word sketch diff successfully', async () => {
      mockClient.GET.mockResolvedValue({
        data: mockResponses.wordSketchDiff,
        error: undefined
      });

      const result = await client.getWordSketchDiff(testParams.wordSketchDiff);

      expect(mockClient.GET).toHaveBeenCalledWith('/search/wsdiff', {
        params: { query: testParams.wordSketchDiff }
      });
      expect(result).toEqual(mockResponses.wordSketchDiff);
    });

    it('should handle API error', async () => {
      mockClient.GET.mockResolvedValue({
        data: undefined,
        error: 'Invalid lemma'
      });

      await expect(client.getWordSketchDiff(testParams.wordSketchDiff)).rejects.toThrow(
        'API Error: Invalid lemma'
      );
    });
  });

  describe('error handling', () => {
    it('should handle network errors gracefully', async () => {
      mockClient.GET.mockRejectedValue(new Error('Network error'));

      await expect(client.getCorpusInfo(testParams.corpusInfo)).rejects.toThrow(
        'Network error'
      );
    });

    it('should handle various error formats', async () => {
      const errorTypes = [
        'String error message',
        { message: 'Object error' },
        { error: 'API error response' }
      ];

      for (const error of errorTypes) {
        mockClient.GET.mockResolvedValue({
          data: undefined,
          error
        });

        await expect(client.getCorpusInfo(testParams.corpusInfo)).rejects.toThrow();
      }
    });
  });
});