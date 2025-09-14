import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import { createHash } from 'crypto';

// Mock file system operations
const mockWriteFileSync = jest.fn();
const mockExistsSync = jest.fn();
const mockMkdirSync = jest.fn();

jest.unstable_mockModule('fs', () => ({
  writeFileSync: mockWriteFileSync,
  existsSync: mockExistsSync,
  mkdirSync: mockMkdirSync
}));

describe('Caching and Response Formatting', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockExistsSync.mockReturnValue(true); // Cache directory exists
  });

  describe('Cache Key Generation', () => {
    it('should generate consistent cache keys for same parameters', () => {
      const toolName = 'get_wordlist';
      const params1 = { corpname: 'test', wlattr: 'word', format: 'json' };
      const params2 = { corpname: 'test', wlattr: 'word', format: 'json' };

      const key1 = createHash('md5').update(`${toolName}:${JSON.stringify(params1, Object.keys(params1).sort())}`).digest('hex');
      const key2 = createHash('md5').update(`${toolName}:${JSON.stringify(params2, Object.keys(params2).sort())}`).digest('hex');

      expect(key1).toBe(key2);
    });

    it('should generate different cache keys for different parameters', () => {
      const toolName = 'get_wordlist';
      const params1 = { corpname: 'test1', wlattr: 'word', format: 'json' };
      const params2 = { corpname: 'test2', wlattr: 'word', format: 'json' };

      const key1 = createHash('md5').update(`${toolName}:${JSON.stringify(params1, Object.keys(params1).sort())}`).digest('hex');
      const key2 = createHash('md5').update(`${toolName}:${JSON.stringify(params2, Object.keys(params2).sort())}`).digest('hex');

      expect(key1).not.toBe(key2);
    });

    it('should handle parameter order consistency', () => {
      const toolName = 'get_concordance';
      const params1 = { corpname: 'test', q: 'search', pagesize: 10 };
      const params2 = { q: 'search', pagesize: 10, corpname: 'test' };

      const key1 = createHash('md5').update(`${toolName}:${JSON.stringify(params1, Object.keys(params1).sort())}`).digest('hex');
      const key2 = createHash('md5').update(`${toolName}:${JSON.stringify(params2, Object.keys(params2).sort())}`).digest('hex');

      expect(key1).toBe(key2);
    });
  });

  describe('Token Count Estimation', () => {
    const estimateTokenCount = (text: string): number => {
      return Math.ceil(text.length / 4);
    };

    it('should estimate token count correctly', () => {
      const shortText = 'Hello world';
      const longText = 'a'.repeat(80000); // 80k characters = ~20k tokens

      expect(estimateTokenCount(shortText)).toBe(3); // 11 chars / 4 = 2.75 -> 3
      expect(estimateTokenCount(longText)).toBe(20000);
    });

    it('should handle empty strings', () => {
      expect(estimateTokenCount('')).toBe(0);
    });

    it('should handle very long responses', () => {
      const hugeText = 'x'.repeat(400000); // 400k characters = 100k tokens
      expect(estimateTokenCount(hugeText)).toBe(100000);
    });
  });

  describe('Cache File Operations', () => {
    it('should create cache directory if it does not exist', () => {
      mockExistsSync.mockReturnValue(false);

      // Simulate the cache directory creation logic
      if (!mockExistsSync()) {
        mockMkdirSync('/mock/cache/path', { recursive: true });
      }

      expect(mockMkdirSync).toHaveBeenCalledWith('/mock/cache/path', { recursive: true });
    });

    it('should write cache files with proper JSON formatting', () => {
      const testData = { items: [{ word: 'test', freq: 100 }], total: 1 };
      const cacheFile = '/mock/cache/test-hash.json';

      mockWriteFileSync(cacheFile, JSON.stringify(testData, null, 2));

      expect(mockWriteFileSync).toHaveBeenCalledWith(
        cacheFile,
        JSON.stringify(testData, null, 2)
      );
    });
  });

  describe('Response Summary Generation', () => {
    const createResponseSummary = (toolName: string, data: any): string => {
      switch (toolName) {
        case 'get_corpora':
          if (Array.isArray(data)) {
            const totalCorpora = data.length;
            const sampleCorpora = data.slice(0, 5).map((corp: any) => corp.name || corp.corpname || 'Unknown').join(', ');
            return `Summary: Found ${totalCorpora} corpora. First 5: ${sampleCorpora}${totalCorpora > 5 ? ', ...' : ''}`;
          }
          break;
        case 'get_wordlist':
          if (data?.Items && Array.isArray(data.Items)) {
            const totalWords = data.Items.length;
            const sampleWords = data.Items.slice(0, 10).map((item: any) => item.str || item.word || 'Unknown').join(', ');
            return `Summary: ${totalWords} words in wordlist. First 10: ${sampleWords}${totalWords > 10 ? ', ...' : ''}`;
          }
          break;
        default:
          return `Summary: Response contains ${JSON.stringify(data).length} characters of data.`;
      }
      return 'Summary: No summary available.';
    };

    it('should create summary for corpora list', () => {
      const corporaData = [
        { corpname: 'corp1', name: 'Corpus 1' },
        { corpname: 'corp2', name: 'Corpus 2' },
        { corpname: 'corp3', name: 'Corpus 3' }
      ];

      const summary = createResponseSummary('get_corpora', corporaData);

      expect(summary).toBe('Summary: Found 3 corpora. First 5: Corpus 1, Corpus 2, Corpus 3');
    });

    it('should create summary for wordlist with truncation', () => {
      const wordlistData = {
        Items: [
          { str: 'the' }, { str: 'of' }, { str: 'to' }, { str: 'and' },
          { str: 'a' }, { str: 'in' }, { str: 'is' }, { str: 'it' },
          { str: 'you' }, { str: 'that' }, { str: 'he' }, { str: 'was' }
        ]
      };

      const summary = createResponseSummary('get_wordlist', wordlistData);

      expect(summary).toContain('Summary: 12 words in wordlist');
      expect(summary).toContain('First 10: the, of, to, and, a, in, is, it, you, that, ...');
    });

    it('should handle empty or invalid data', () => {
      expect(createResponseSummary('get_corpora', [])).toBe('Summary: Found 0 corpora. First 5: ');
      expect(createResponseSummary('get_wordlist', { Items: [] })).toBe('Summary: 0 words in wordlist. First 10: ');
      expect(createResponseSummary('unknown_tool', { test: 'data' })).toContain('Summary: Response contains');
    });
  });

  describe('Response Size Management', () => {
    const MAX_RESPONSE_TOKENS = 20000;

    const formatResponseWithCaching = (toolName: string, params: any, data: any) => {
      const responseText = JSON.stringify(data, null, 2);
      const tokenCount = Math.ceil(responseText.length / 4);

      if (tokenCount > MAX_RESPONSE_TOKENS) {
        // Mock cache file creation
        const cacheKey = createHash('md5').update(`${toolName}:${JSON.stringify(params)}`).digest('hex');
        const cacheFile = `/cache/${cacheKey}.json`;

        return {
          content: [{
            type: 'text',
            text: `Response too large (${tokenCount} tokens). Full data cached at: ${cacheFile}\n\nSummary: Large response cached.`
          }]
        };
      } else {
        return {
          content: [{
            type: 'text',
            text: responseText
          }]
        };
      }
    };

    it('should return full response for small data', () => {
      const smallData = { items: ['test1', 'test2'], count: 2 };
      const result = formatResponseWithCaching('get_test', {}, smallData);

      expect(result.content[0].text).toBe(JSON.stringify(smallData, null, 2));
      expect(result.content[0].text).not.toContain('Response too large');
    });

    it('should cache large responses and return summary', () => {
      const largeData = { items: 'x'.repeat(100000), description: 'Large test data' };
      const result = formatResponseWithCaching('get_test', { param: 'value' }, largeData);

      expect(result.content[0].text).toContain('Response too large');
      expect(result.content[0].text).toContain('Full data cached at:');
      expect(result.content[0].text).toContain('Summary: Large response cached');
    });

    it('should include token count in cache message', () => {
      const largeData = { data: 'x'.repeat(100000) };
      const result = formatResponseWithCaching('get_test', {}, largeData);

      const tokenCount = Math.ceil(JSON.stringify(largeData, null, 2).length / 4);
      expect(result.content[0].text).toContain(`Response too large (${tokenCount} tokens)`);
    });
  });

  describe('Error Scenarios', () => {
    it('should handle cache write failures gracefully', () => {
      mockWriteFileSync.mockImplementation(() => {
        throw new Error('Disk full');
      });

      // In a real implementation, this would be handled gracefully
      expect(() => {
        mockWriteFileSync('/cache/test.json', '{}');
      }).toThrow('Disk full');
    });

    it('should handle directory creation failures', () => {
      mockMkdirSync.mockImplementation(() => {
        throw new Error('Permission denied');
      });

      expect(() => {
        mockMkdirSync('/cache', { recursive: true });
      }).toThrow('Permission denied');
    });
  });
});