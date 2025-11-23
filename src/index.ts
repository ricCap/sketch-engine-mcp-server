#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { SketchEngineClient } from "./client.js";
import type { paths } from "./types/sketch-engine-api.js";
import { createHash } from "crypto";
import { writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { cwd } from "process";

const MAX_RESPONSE_TOKENS = 20000; // Conservative limit below 25k
// Use process.cwd() instead of import.meta.url for better CommonJS compatibility
const CACHE_DIR = join(cwd(), 'cache');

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
  pagesize: z.number().optional().describe("Number of concordance lines"),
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
  ml1attr: z.string().describe("First frequency attribute"),
  ml1ctx: z.string().describe("Context position for first attribute"),
  ml2attr: z.string().optional().describe("Second frequency attribute"),
  ml2ctx: z.string().optional().describe("Context position for second attribute"),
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

const CQLQuerySchema = z.object({
  corpname: z.string().describe("Name of the corpus"),
  q: z.string().optional().describe("CQL query string. Examples: [lemma=\"run\"], [word=\"the\"], [tag=\"NN.*\"], [lemma=\"get\" & tag=\"V.*\"]"),
  json: z.string().optional().describe("JSON parameter for complex queries with filters, sorts, or parallel concordances"),
  pagesize: z.number().optional().describe("Number of concordance lines to return"),
  usesubcorp: z.string().optional().describe("Name of subcorpus"),
  attrs: z.string().optional().describe("Positional attributes to display"),
  refs: z.string().optional().describe("Structural attributes (metadata) to display"),
}).refine(data => (data.q && !data.json) || (!data.q && data.json), {
  message: "Exactly one of 'q' or 'json' must be provided (not both, not neither)",
});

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
    case 'execute_cql_query':
      if (data?.Lines && Array.isArray(data.Lines)) {
        const totalLines = data.Lines.length;
        return `Summary: Found ${totalLines} concordance lines from CQL query.\n\nHint: Use the 'pagesize' parameter to limit results (default: 40, try values like 10-20 for manageable responses).`;
      }
      return `Summary: Large CQL query results available in cache file.\n\nHint: Use more specific CQL patterns or reduce pagesize parameter.`;
    case 'get_word_sketch_diff':
      return `Summary: Large word sketch difference data available in cache file.\n\nHint: Use 'minfreq', 'maxcommon', or 'maxexclusive' parameters to limit the number of collocations shown.`;
    default:
      return `Summary: Large response data available in cache file.`;
  }
  return `Summary: Response contains ${JSON.stringify(data).length} characters of data.`;
}

// Type mapping functions to convert Zod schemas to OpenAPI types
function mapCorpusInfoParams(params: z.infer<typeof CorpusInfoSchema>): paths["/search/corp_info"]["get"]["parameters"]["query"] {
  return params;
}

function mapWordlistParams(params: z.infer<typeof WordlistSchema>): paths["/search/wordlist"]["get"]["parameters"]["query"] {
  return params;
}

function mapConcordanceParams(params: z.infer<typeof ConcordanceSchema>): paths["/search/concordance"]["get"]["parameters"]["query"] {
  return params;
}

function mapWordSketchParams(params: z.infer<typeof WordSketchSchema>): paths["/search/wsketch"]["get"]["parameters"]["query"] {
  return params;
}


function mapFrequencyDistributionParams(params: z.infer<typeof FrequencyDistributionSchema>): paths["/search/freqml"]["get"]["parameters"]["query"] {
  return params;
}

function mapKeywordsParams(params: z.infer<typeof KeywordsSchema>): paths["/search/extract_keywords"]["get"]["parameters"]["query"] {
  return params;
}

function mapCollocationsParams(params: z.infer<typeof CollocationsSchema>): paths["/search/collx"]["get"]["parameters"]["query"] {
  return params;
}

function mapCQLQueryParams(params: z.infer<typeof CQLQuerySchema>): paths["/search/concordance"]["get"]["parameters"]["query"] {
  return params as any;
}

function mapWordSketchDiffParams(params: z.infer<typeof WordSketchDiffSchema>): paths["/search/wsdiff"]["get"]["parameters"]["query"] {
  return params as any;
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
              description: "Number of concordance lines to return",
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
            ml1attr: {
              type: "string",
              description: "First frequency attribute",
            },
            ml1ctx: {
              type: "string",
              description: "Context position for first attribute",
            },
            ml2attr: {
              type: "string",
              description: "Second frequency attribute (optional)",
            },
            ml2ctx: {
              type: "string",
              description: "Context position for second attribute (optional)",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "q", "ml1attr", "ml1ctx"],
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
      {
        name: "execute_cql_query",
        description: "Execute arbitrary CQL (Corpus Query Language) queries. Documentation: https://www.sketchengine.eu/documentation/corpus-querying/. Use 'q' for simple queries or 'json' for complex queries with filters/sorts. Do not use both simultaneously.",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            q: {
              type: "string",
              description: "CQL query string. Examples: [lemma=\"run\"] (lemma search), [word=\"the\"] (word search), [tag=\"NN.*\"] (POS tag), [lemma=\"get\" & tag=\"V.*\"] (combined conditions)",
            },
            json: {
              type: "string",
              description: "JSON parameter for complex queries with filters, sorts, or parallel concordances. Use this instead of 'q' for advanced queries.",
            },
            pagesize: {
              type: "number",
              description: "Number of concordance lines to return",
            },
            usesubcorp: {
              type: "string",
              description: "Name of subcorpus (optional)",
            },
            attrs: {
              type: "string",
              description: "Positional attributes to display (optional)",
            },
            refs: {
              type: "string",
              description: "Structural attributes (metadata) to display (optional)",
            },
          },
          required: ["corpname"],
        },
      },
      {
        name: "get_word_sketch_diff",
        description: "Compare the behavior of two words/lemmas via their collocations. Returns scores indicating which collocation is more typical of which word, useful for observing differences between similar words.",
        inputSchema: {
          type: "object",
          properties: {
            corpname: {
              type: "string",
              description: "Name of the corpus",
            },
            lemma: {
              type: "string",
              description: "First lemma to compare",
            },
            lemma_2: {
              type: "string",
              description: "Second lemma to compare",
            },
            lpos: {
              type: "string",
              description: "Part of speech filter (e.g., 'n' for noun, 'v' for verb) (optional)",
            },
            diff_by: {
              type: "string",
              enum: ["lemma", "word form", "subcorpus"],
              description: "Comparison mode: 'lemma' compares two lemmas (default), 'word form' compares word forms of same lemma, 'subcorpus' compares same lemma in different subcorpora (optional)",
            },
            wordform1: {
              type: "string",
              description: "First word form to compare (requires diff_by='word form') (optional)",
            },
            wordform2: {
              type: "string",
              description: "Second word form to compare (requires diff_by='word form') (optional)",
            },
            subcorp1: {
              type: "string",
              description: "First subcorpus name (requires diff_by='subcorpus') (optional)",
            },
            subcorp2: {
              type: "string",
              description: "Second subcorpus name (requires diff_by='subcorpus') (optional)",
            },
            minfreq: {
              type: "number",
              description: "Minimum frequency threshold for collocations (optional)",
            },
            maxcommon: {
              type: "number",
              description: "Maximum number of common collocations to show (optional)",
            },
            maxexclusive: {
              type: "number",
              description: "Maximum number of exclusive collocations per word (optional)",
            },
            separate_blocks: {
              type: "boolean",
              description: "Separate collocations into blocks by grammatical relation (optional)",
            },
            format: {
              type: "string",
              enum: ["json", "txt"],
              default: "json",
              description: "Response format",
            },
          },
          required: ["corpname", "lemma", "lemma_2"],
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
        const apiParams = mapCorpusInfoParams(params);
        const result = await client.getCorpusInfo(apiParams);
        return formatResponseWithCaching("get_corpus_info", params, result);
      }

      case "get_wordlist": {
        const params = WordlistSchema.parse(args);
        const apiParams = mapWordlistParams(params);
        const result = await client.getWordlist(apiParams);
        return formatResponseWithCaching("get_wordlist", params, result);
      }

      case "get_concordance": {
        const params = ConcordanceSchema.parse(args);
        const apiParams = mapConcordanceParams(params);
        const result = await client.getConcordance(apiParams);
        return formatResponseWithCaching("get_concordance", params, result);
      }

      case "get_word_sketch": {
        const params = WordSketchSchema.parse(args);
        const apiParams = mapWordSketchParams(params);
        const result = await client.getWordSketch(apiParams);
        return formatResponseWithCaching("get_word_sketch", params, result);
      }

      case "get_corpora": {
        const params = CorporaListSchema.parse(args);
        const result = await client.getCorpora();
        return formatResponseWithCaching("get_corpora", params, result);
      }

      case "get_frequency_distribution": {
        const params = FrequencyDistributionSchema.parse(args);
        const apiParams = mapFrequencyDistributionParams(params);
        const result = await client.getFrequencyDistribution(apiParams);
        return formatResponseWithCaching("get_frequency_distribution", params, result);
      }

      case "get_keywords": {
        const params = KeywordsSchema.parse(args);
        const apiParams = mapKeywordsParams(params);
        const result = await client.getKeywords(apiParams);
        return formatResponseWithCaching("get_keywords", params, result);
      }

      case "get_collocations": {
        const params = CollocationsSchema.parse(args);
        const apiParams = mapCollocationsParams(params);
        const result = await client.getCollocations(apiParams);
        return formatResponseWithCaching("get_collocations", params, result);
      }

      case "execute_cql_query": {
        const params = CQLQuerySchema.parse(args);
        const apiParams = mapCQLQueryParams(params);
        const result = await client.getConcordance(apiParams);
        return formatResponseWithCaching("execute_cql_query", params, result);
      }

      case "get_word_sketch_diff": {
        const params = WordSketchDiffSchema.parse(args);
        const apiParams = mapWordSketchDiffParams(params);
        const result = await client.getWordSketchDiff(apiParams);
        return formatResponseWithCaching("get_word_sketch_diff", params, result);
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`API Error: ${error.message}`);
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