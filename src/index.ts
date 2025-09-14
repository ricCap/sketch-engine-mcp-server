#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";
import { z } from "zod";
import { createHash } from "crypto";
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const BASE_URL = "https://api.sketchengine.eu";
const MAX_RESPONSE_TOKENS = 20000; // Conservative limit below 25k
const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cache');

// Ensure cache directory exists
if (!existsSync(CACHE_DIR)) {
  mkdirSync(CACHE_DIR, { recursive: true });
}

const CorpusInfoSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  usesubcorp: z.string().optional().describe("Name of subcorpus"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const WordlistSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  wlattr: z.string().default("word").describe("Attribute for wordlist"),
  wlmaxitems: z.number().default(100).describe("Maximum number of items"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const ConcordanceSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  q: z.string().describe("Query string"),
  pagesize: z.number().default(40).describe("Number of concordance lines"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const WordSketchSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  lemma: z.string().describe("Lemma to analyze"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const CorporaListSchema = z.object({
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const FrequencyDistributionSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  q: z.string().describe("Query string"),
  fcrit: z.string().describe("Frequency criterion (e.g., 'word 0', 'lemma 0')"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const KeywordsSchema = z.object({
  corpname: z.string().describe("Name of the focus corpus"),
  ref_corpname: z.string().describe("Name of the reference corpus"),
  wlmaxitems: z.number().default(100).describe("Maximum number of keywords"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

const CollocationsSchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  q: z.string().describe("Query string"),
  cattr: z.string().describe("Collocation attribute (e.g., 'word', 'lemma')"),
  format: z.enum(["json", "txt"]).default("json").describe("Response format"),
});

// Helper functions for response management
function generateCacheKey(toolName: string, params: any): string {
  const paramsString = JSON.stringify(params, Object.keys(params).sort());
  return createHash('md5').update(`${toolName}:${paramsString}`).digest('hex');
}

function estimateTokenCount(text: string): number {
  // Rough estimation: ~4 characters per token for JSON data
  return Math.ceil(text.length / 4);
}

function cacheResponse(cacheKey: string, data: any): string {
  const cacheFile = join(CACHE_DIR, `${cacheKey}.json`);
  writeFileSync(cacheFile, JSON.stringify(data, null, 2));
  return cacheFile;
}

function getCachedResponse(cacheKey: string): any | null {
  const cacheFile = join(CACHE_DIR, `${cacheKey}.json`);
  if (existsSync(cacheFile)) {
    try {
      return JSON.parse(readFileSync(cacheFile, 'utf8'));
    } catch (error) {
      // Cache file corrupted, ignore
      return null;
    }
  }
  return null;
}

function formatResponseWithCaching(toolName: string, params: any, data: any): any {
  const cacheKey = generateCacheKey(toolName, params);
  
  // Cache the full response
  const cacheFile = cacheResponse(cacheKey, data);
  
  // Create response text
  const responseText = JSON.stringify(data, null, 2);
  const tokenCount = estimateTokenCount(responseText);
  
  if (tokenCount > MAX_RESPONSE_TOKENS) {
    // Response is too large, provide summary and cache reference
    const summary = createResponseSummary(toolName, data);
    return {
      content: [
        {
          type: "text",
          text: `Response too large (${tokenCount} tokens). Full data cached at: ${cacheFile}\n\n${summary}\n\nTo access full data, use smaller queries or filtering parameters.`,
        },
      ],
    };
  } else {
    // Response is within limits
    return {
      content: [
        {
          type: "text",
          text: responseText,
        },
      ],
    };
  }
}

function createResponseSummary(toolName: string, data: any): string {
  switch (toolName) {
    case 'get_corpora':
      if (Array.isArray(data)) {
        const totalCorpora = data.length;
        const sampleCorpora = data.slice(0, 5).map((corp: any) => corp.name || corp.corpname || 'Unknown').join(', ');
        return `Summary: Found ${totalCorpora} corpora. First 5: ${sampleCorpora}${totalCorpora > 5 ? ', ...' : ''}\n\nHint: This response was too large. The full corpus list has been cached. Consider using specific corpus names if you know what you're looking for.`;
      }
      break;
    case 'get_wordlist':
      if (data?.Items && Array.isArray(data.Items)) {
        const totalWords = data.Items.length;
        const sampleWords = data.Items.slice(0, 10).map((item: any) => item.str || item.word || 'Unknown').join(', ');
        return `Summary: ${totalWords} words in wordlist. First 10: ${sampleWords}${totalWords > 10 ? ', ...' : ''}\n\nHint: Use the 'wlmaxitems' parameter to limit results (default: 100, try values like 20-50 for manageable responses).`;
      }
      break;
    case 'get_concordance':
      if (data?.Lines && Array.isArray(data.Lines)) {
        const totalLines = data.Lines.length;
        return `Summary: Found ${totalLines} concordance lines.\n\nHint: Use the 'pagesize' parameter to limit results (default: 40, try values like 10-20 for manageable responses).`;
      }
      break;
    case 'get_frequency_distribution':
      return `Summary: Large frequency distribution data available in cache file.\n\nHint: This response was too large. Consider using more specific query parameters to limit the scope.`;
    case 'get_word_sketch':
      return `Summary: Large word sketch data available in cache file.\n\nHint: This response was too large. The word sketch contains detailed grammatical relations - full data is cached.`;
    case 'get_keywords':
      return `Summary: Large keywords comparison data available in cache file.\n\nHint: Use the 'wlmaxitems' parameter to limit results (default: 100, try smaller values like 20-50).`;
    case 'get_collocations':
      return `Summary: Large collocations data available in cache file.\n\nHint: This response was too large. Consider using more specific query parameters or filtering options.`;
    default:
      return `Summary: Large response data available in cache file.`;
  }
  return `Summary: Response contains ${JSON.stringify(data).length} characters of data.`;
}

class SketchEngineClient {
  private client: AxiosInstance;

  constructor(apiKey: string) {
    this.client = axios.create({
      baseURL: BASE_URL,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });
  }

  async getCorpusInfo(params: z.infer<typeof CorpusInfoSchema>) {
    const response = await this.client.get("/search/corp_info", { params });
    return response.data;
  }

  async getWordlist(params: z.infer<typeof WordlistSchema>) {
    const response = await this.client.get("/search/wordlist", { params });
    return response.data;
  }

  async getConcordance(params: z.infer<typeof ConcordanceSchema>) {
    const response = await this.client.get("/search/concordance", { params });
    return response.data;
  }

  async getWordSketch(params: z.infer<typeof WordSketchSchema>) {
    const response = await this.client.get("/search/wsketch", { params });
    return response.data;
  }

  async getCorpora(params: z.infer<typeof CorporaListSchema>) {
    const response = await this.client.get("/ca/api/corpora", { params });
    return response.data;
  }

  async getFrequencyDistribution(params: z.infer<typeof FrequencyDistributionSchema>) {
    const response = await this.client.get("/search/freqml", { params });
    return response.data;
  }

  async getKeywords(params: z.infer<typeof KeywordsSchema>) {
    const response = await this.client.get("/search/extract_keywords", { params });
    return response.data;
  }

  async getCollocations(params: z.infer<typeof CollocationsSchema>) {
    const response = await this.client.get("/search/collx", { params });
    return response.data;
  }
}

const server = new Server(
  {
    name: "sketch-engine-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_corpus_info",
        description: "Get statistics and information about a corpus",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            usesubcorp: {
              type: "string",
              description: "Name of subcorpus (optional)",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname"],
        },
      },
      {
        name: "get_wordlist",
        description: "Generate a wordlist from a corpus",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            wlattr: {
              type: "string",
              default: "word",
              description: "Attribute for wordlist (word, lemma, tag, etc.)",
            },
            wlmaxitems: {
              type: "number",
              default: 100,
              description: "Maximum number of items to return",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname"],
        },
      },
      {
        name: "get_concordance",
        description: "Search for concordance lines in a corpus",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            q: {
              type: "string",
              description: "Query string (CQL syntax)",
            },
            pagesize: {
              type: "number",
              default: 40,
              description: "Number of concordance lines to return",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "q"],
        },
      },
      {
        name: "get_word_sketch",
        description: "Get word sketch (grammatical relations) for a lemma",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            lemma: {
              type: "string",
              description: "Lemma to analyze",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "lemma"],
        },
      },
      {
        name: "get_corpora",
        description: "List available corpora",
        inputSchema: {
          type: "object",
          properties: {
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: [],
        },
      },
      {
        name: "get_frequency_distribution",
        description: "Get frequency distribution for a query",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            q: {
              type: "string",
              description: "Query string",
            },
            fcrit: {
              type: "string",
              description: "Frequency criterion (e.g., 'word 0', 'lemma 0')",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "q", "fcrit"],
        },
      },
      {
        name: "get_keywords",
        description: "Extract keywords by comparing two corpora",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the focus corpus",
            },
            ref_corpname: {
              type: "string",
              description: "Name of the reference corpus",
            },
            wlmaxitems: {
              type: "number",
              default: 100,
              description: "Maximum number of keywords",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "ref_corpname"],
        },
      },
      {
        name: "get_collocations",
        description: "Get collocations for a query",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            q: {
              type: "string",
              description: "Query string",
            },
            cattr: {
              type: "string",
              description: "Collocation attribute (e.g., 'word', 'lemma')",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "q", "cattr"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  const apiKey = process.env.SKETCH_ENGINE_API_KEY;
  if (!apiKey) {
    throw new Error("SKETCH_ENGINE_API_KEY environment variable is required");
  }

  const client = new SketchEngineClient(apiKey);

  try {
    switch (name) {
      case "get_corpus_info": {
        const params = CorpusInfoSchema.parse(args);
        const result = await client.getCorpusInfo(params);
        return formatResponseWithCaching("get_corpus_info", params, result);
      }

      case "get_wordlist": {
        const params = WordlistSchema.parse(args);
        const result = await client.getWordlist(params);
        return formatResponseWithCaching("get_wordlist", params, result);
      }

      case "get_concordance": {
        const params = ConcordanceSchema.parse(args);
        const result = await client.getConcordance(params);
        return formatResponseWithCaching("get_concordance", params, result);
      }

      case "get_word_sketch": {
        const params = WordSketchSchema.parse(args);
        const result = await client.getWordSketch(params);
        return formatResponseWithCaching("get_word_sketch", params, result);
      }

      case "get_corpora": {
        const params = CorporaListSchema.parse(args);
        const result = await client.getCorpora(params);
        return formatResponseWithCaching("get_corpora", params, result);
      }

      case "get_frequency_distribution": {
        const params = FrequencyDistributionSchema.parse(args);
        const result = await client.getFrequencyDistribution(params);
        return formatResponseWithCaching("get_frequency_distribution", params, result);
      }

      case "get_keywords": {
        const params = KeywordsSchema.parse(args);
        const result = await client.getKeywords(params);
        return formatResponseWithCaching("get_keywords", params, result);
      }

      case "get_collocations": {
        const params = CollocationsSchema.parse(args);
        const result = await client.getCollocations(params);
        return formatResponseWithCaching("get_collocations", params, result);
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`API Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
    }
    throw error;
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    console.error("Sketch Engine MCP Server starting...");

    await server.connect(transport);
    console.error("Sketch Engine MCP Server running on stdio");
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});