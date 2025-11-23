import { jest } from '@jest/globals';

export const mockApiKey = 'test-api-key-123';

// Mock response data for different endpoints
export const mockResponses = {
  corpusInfo: {
    corpname: 'test-corpus',
    sizes: {
      tokencount: 1000000,
      wordcount: 800000,
      doccount: 100
    },
    attrlist: ['word', 'lemma', 'tag', 'pos'],
    info: {
      NAME: 'Test Corpus',
      PATH: '/corpora/test',
      LANGUAGE: 'English'
    }
  },

  wordlist: {
    items: [
      { str: 'the', frq: 50000 },
      { str: 'of', frq: 30000 },
      { str: 'to', frq: 25000 },
      { str: 'and', frq: 20000 },
      { str: 'a', frq: 18000 }
    ],
    lastpage: 1,
    finished: true
  },

  concordance: {
    Lines: [
      {
        Left: [{ str: 'This', attr_name: 'word' }],
        Kwic: [{ str: 'is', attr_name: 'word' }],
        Right: [{ str: 'a', attr_name: 'word' }, { str: 'test', attr_name: 'word' }]
      },
      {
        Left: [{ str: 'That', attr_name: 'word' }],
        Kwic: [{ str: 'is', attr_name: 'word' }],
        Right: [{ str: 'another', attr_name: 'word' }, { str: 'example', attr_name: 'word' }]
      }
    ],
    finished: true,
    fullsize: 2
  },

  wordSketch: {
    Gramrels: [
      {
        name: 'object',
        Words: [
          { word: 'car', score: 5.2, frq: 100 },
          { word: 'house', score: 4.8, frq: 80 }
        ]
      },
      {
        name: 'subject',
        Words: [
          { word: 'person', score: 6.1, frq: 120 },
          { word: 'man', score: 5.5, frq: 90 }
        ]
      }
    ]
  },

  corpora: [
    {
      corpname: 'preloaded/bnc2_tt21',
      name: 'British National Corpus',
      language: 'English',
      size: 100000000
    },
    {
      corpname: 'preloaded/coca',
      name: 'Corpus of Contemporary American English',
      language: 'English',
      size: 500000000
    }
  ],

  frequencyDistribution: {
    Items: [
      { Word: [{ str: 'the' }], frq: 1000, norm: 5.2 },
      { Word: [{ str: 'of' }], frq: 800, norm: 4.1 },
      { Word: [{ str: 'to' }], frq: 700, norm: 3.6 }
    ],
    finished: true
  },

  keywords: {
    Items: [
      { str: 'academic', score: 15.2, frq: 500, rel_frq: 2.3 },
      { str: 'research', score: 12.8, frq: 400, rel_frq: 1.9 },
      { str: 'university', score: 10.5, frq: 300, rel_frq: 1.5 }
    ]
  },

  collocations: {
    Items: [
      { word: 'strong', score: 8.5, frq: 200 },
      { word: 'weak', score: 7.2, frq: 150 },
      { word: 'powerful', score: 6.8, frq: 120 }
    ]
  },

  wordSketchDiff: {
    Gramrels: [
      {
        name: 'modifiers',
        Words1: [
          { word: 'very', score: 7.5, frq: 150 },
          { word: 'extremely', score: 6.2, frq: 80 }
        ],
        Words2: [
          { word: 'deeply', score: 5.8, frq: 70 },
          { word: 'terribly', score: 5.1, frq: 60 }
        ],
        Common: [
          { word: 'really', score: 4.5, frq: 100 }
        ]
      }
    ]
  }
};

// Mock fetch function for openapi-fetch
export const createMockFetch = (responseData: any, status = 200) => {
  return jest.fn<() => Promise<any>>().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(responseData),
    text: () => Promise.resolve(JSON.stringify(responseData))
  });
};

// Helper to create mock client responses
export const createMockClient = () => {
  return {
    GET: jest.fn()
  };
};

// Test parameters for different endpoints
export const testParams = {
  corpusInfo: {
    corpname: 'test-corpus',
    format: 'json' as const
  },

  wordlist: {
    corpname: 'test-corpus',
    wlattr: 'word',
    wlmaxitems: 10,
    format: 'json' as const
  },

  concordance: {
    corpname: 'test-corpus',
    q: 'test',
    pagesize: 10,
    format: 'json' as const
  },

  wordSketch: {
    corpname: 'test-corpus',
    lemma: 'test',
    format: 'json' as const
  },

  corpora: {
    format: 'json' as const
  },

  frequencyDistribution: {
    corpname: 'test-corpus',
    q: 'test',
    ml1attr: 'word',
    ml1ctx: '0',
    format: 'json' as const
  },

  keywords: {
    corpname: 'test-corpus',
    ref_corpname: 'reference-corpus',
    wlmaxitems: 10,
    format: 'json' as const
  },

  collocations: {
    corpname: 'test-corpus',
    q: 'test',
    cattr: 'word',
    format: 'json' as const
  },

  wordSketchDiff: {
    corpname: 'test-corpus',
    lemma: 'happy',
    lemma_2: 'sad',
    format: 'json' as const
  }
};

// Helper to validate MCP tool response format
export const validateMCPResponse = (response: any) => {
  expect(response).toBeDefined();
  expect(response.content).toBeDefined();
  expect(Array.isArray(response.content)).toBe(true);
  expect(response.content.length).toBeGreaterThan(0);
  expect(response.content[0]).toHaveProperty('type');
  expect(response.content[0]).toHaveProperty('text');
};