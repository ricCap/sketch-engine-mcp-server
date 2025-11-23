import createClient from "openapi-fetch";
import type { paths } from "./types/sketch-engine-api.js";

const BASE_URL = "https://api.sketchengine.eu";

export class SketchEngineClient {
  private client: ReturnType<typeof createClient<paths>>;

  constructor(apiKey: string) {
    this.client = createClient<paths>({
      baseUrl: BASE_URL,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    });
  }

  async getCorpusInfo(params: paths["/search/corp_info"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/corp_info", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getWordlist(params: paths["/search/wordlist"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/wordlist", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getConcordance(params: paths["/search/concordance"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/concordance", {
      params: { query: { ...params, action: "concordance" } }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getWordSketch(params: paths["/search/wsketch"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/wsketch", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getCorpora() {
    const { data, error } = await this.client.GET("/ca/api/corpora");

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getFrequencyDistribution(params: paths["/search/freqml"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/freqml", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getKeywords(params: paths["/search/extract_keywords"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/extract_keywords", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getCollocations(params: paths["/search/collx"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/collx", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }

  async getWordSketchDiff(params: paths["/search/wsdiff"]["get"]["parameters"]["query"]) {
    const { data, error } = await this.client.GET("/search/wsdiff", {
      params: { query: params }
    });

    if (error) {
      throw new Error(`API Error: ${error}`);
    }

    return data;
  }
}