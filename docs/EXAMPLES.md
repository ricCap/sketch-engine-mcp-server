# Sketch Engine MCP Server - Usage Examples & Prompts

This document provides practical examples and suggested prompts for using the Sketch Engine MCP server with Claude
 Code.

## Quick Start Prompts

### Basic Corpus Analysis
```
"Show me the word sketch for 'happiness' using the EnTenTen21 corpus"
"Get collocations for the word 'technology' in a recent English corpus"
"Find words similar to 'intelligent' using the thesaurus function"
```

### Concordance Searches
```
"Search for concordances of 'artificial intelligence' in EnTenTen21 and show 20 examples"
"Find all instances of the phrase 'climate change' in context"
"Show me examples of how 'sustainable' is used in different contexts"
```

### Comparative Analysis
```
"Compare the word sketches of 'happy' vs 'joyful' to see their different usage patterns"
"Use word sketch diff to compare the collocations of 'happy' and 'sad' in English"
"Compare word forms 'run' vs 'running' to see how their collocations differ"
"Extract keywords that distinguish academic writing from news articles"
"Show differences between British and American English usage of 'colour' vs 'color'"
```

### Frequency Analysis
```
"Generate a frequency wordlist from EnTenTen21 with the top 50 most common words"
"Get frequency distribution of words ending in '-tion' in academic texts"
"Show me the most frequent adjectives that modify 'environment'"
```

## Available Corpora Examples

### Popular English Corpora
- `preloaded/ententen21_tt31` - Latest English
-  web corpus (2021)
- `preloaded/ententen20_tt31_1` - English web corpus (2020)
- `preloaded/ententen18_tt31` - English web corpus (2018)

### Specialized Corpora
- Academic corpora for scholarly language analysis
- News corpora for journalistic language patterns
- Literature corpora for creative writing analysis

## Detailed Usage Examples

### 1. Word Sketch Analysis
**Prompt**: "Analyze the word 'innovation' using word sketch - show me what adjectives, verbs, and nouns commonly appear with it"

**What this does**:
- Retrieves grammatical relations for "innovation"
- Shows modifiers like "technological innovation", "radical innovation"
- Displays verbs like "foster innovation", "drive innovation"
- Lists objects like "innovation in healthcare", "innovation strategy"

### 2. Collocation Discovery
**Prompt**: "Find strong collocations for 'machine learning' in technical texts"

**What this does**:
- Searches for words that frequently appear near "machine learning"
- Ranks them by statistical association strength
- Helps identify domain-specific terminology

### 3. Synonym Exploration
**Prompt**: "Use the thesaurus to find words similar to 'analyze' and rank them by semantic closeness"

**What this does**:
- Generates semantically similar words like "examine", "investigate", "study"
- Provides statistical scores for similarity
- Useful for writing variation and vocabulary expansion

### 4. Comparative Word Analysis
**Prompt**: "Compare 'big' vs 'large' - show me their different usage patterns and collocations"

**What this does**:
- Reveals "big data", "big picture" vs "large scale", "large amount"
- Shows stylistic and register differences
- Helps with precise word choice

### 4a. Word Sketch Diff - Advanced Comparison
**Prompt**: "Use word sketch diff to compare 'happy' and 'sad' as adjectives - show me their unique and common collocations"

**What this does**:
- Compares two words/lemmas side-by-side
- Shows collocations unique to each word (e.g., "happy" with "ending", "sad" with "story")
- Displays common collocations shared by both words
- Organized by grammatical relations (modifiers, subjects, objects)

**Advanced modes**:
- **Word form comparison**: Compare different forms of the same lemma (e.g., "run" vs "running")
  - Useful for understanding how inflections affect usage
- **Subcorpus comparison**: Compare the same word across different subcorpora (e.g., news vs academic)
  - Reveals domain-specific usage patterns

**Optional parameters for fine-tuning**:
- `lpos`: Filter by part of speech (e.g., 'adj', 'n', 'v')
- `minfreq`: Set minimum frequency threshold for collocations
- `maxcommon`: Limit number of common collocations shown
- `maxexclusive`: Limit number of exclusive collocations per word
- `separate_blocks`: Organize results by grammatical relation

**Example prompts**:
```
"Compare the adjectives 'fast' and 'quick' using word sketch diff"
"Use word sketch diff to compare word forms 'data' vs 'datum'"
"Compare 'research' in academic vs news subcorpora using word sketch diff"
"Show me word sketch diff for 'good' vs 'bad' with only the top 10 common collocations"
```

### 5. Keyword Extraction
**Prompt**: "Extract keywords that are characteristic of scientific papers compared to general web text"

**What this does**:
- Compares specialized corpus against general reference
- Identifies domain-specific vocabulary
- Useful for terminology research

### 6. Frequency Analysis
**Prompt**: "Get a wordlist of the 100 most frequent nouns in recent English, excluding common function words"

**What this does**:
- Filters by part-of-speech (nouns only)
- Provides frequency rankings
- Excludes grammatical words to focus on content

## Research Applications

### Academic Writing
```
"Analyze academic hedging language - find frequent phrases like 'it appears that', 'it seems likely'"
"Extract typical phrasal verbs used in research papers"
"Compare the language of abstracts vs conclusions in academic papers"
```

### Language Learning
```
"Find the most common collocations for 'make' and 'do' to help ESL students"
"Show typical adjective-noun combinations for describing emotions"
"Generate examples of conditionals ('if...then') from real text"
```

### Content Creation
```
"Find powerful adjectives that commonly modify 'solution' in business contexts"
"Discover trending terminology in technology discussions"
"Analyze the language patterns in successful marketing copy"
```

### Linguistic Research
```
"Track the evolution of the word 'viral' from medical to internet contexts"
"Compare gendered language patterns in different text types"
"Analyze regional variations in English vocabulary usage"
```

## Advanced Query Techniques

### Using CQL (Corpus Query Language)

The `execute_cql_query` tool allows you to run arbitrary CQL queries. See the [Sketch Engine CQL documentation](https://www.sketchengine.eu/documentation/corpus-querying/) for full syntax reference.

#### Basic CQL Patterns
```
"Execute a CQL query to find all instances of the lemma 'run': [lemma=\"run\"]"
"Search for the word 'technology' using CQL: [word=\"technology\"]"
"Find all nouns using POS tags: [tag=\"NN.*\"]"
"Find verbs in past tense: [tag=\"VBD\"]"
```

#### Combined Conditions
```
"Execute CQL query to find 'get' as a verb: [lemma=\"get\" & tag=\"V.*\"]"
"Search for adjectives modifying nouns: [tag=\"JJ\"] [tag=\"NN.*\"]"
"Find articles followed by nouns: [word=\"the\"] [tag=\"NN.*\"]"
```

#### Wildcards and Regex
```
"Use CQL to find words starting with 'un': [word=\"un.*\"]"
"Search for all -ing forms: [word=\".*ing\"]"
"Find words ending in 'tion': [word=\".*tion\"]"
```

#### Multi-word Patterns
```
"Execute CQL query to find 'very' followed by an adjective: [word=\"very\"] [tag=\"JJ\"]"
"Search for 'more...than' constructions: [word=\"more\"] []{0,3} [word=\"than\"]"
"Find passive voice constructions: [lemma=\"be\"] [tag=\"VBN\"]"
```

### Metadata-Based Searches
```
"Analyze language differences between texts published before and after 2020"
"Compare vocabulary in texts tagged as 'formal' vs 'informal'"
"Extract terminology specific to medical vs legal domains"
```

## Tips for Effective Usage

### 1. Start Broad, Then Narrow
- Begin with general word sketches or wordlists
- Use results to formulate more specific queries
- Drill down into interesting patterns

### 2. Use Multiple Tools Together
- Combine concordance with frequency analysis
- Follow up word sketches with thesaurus lookups
- Cross-reference findings with different corpora

### 3. Consider Context and Register
- Specify the type of text you're interested in
- Consider time periods for temporal analysis
- Account for regional and stylistic variations

### 4. Leverage Statistical Scores
- Pay attention to frequency and association scores
- Higher scores indicate stronger/more typical patterns
- Use scores to prioritize findings

## Sample Analysis Workflows

### Workflow 1: New Word Investigation
1. "Get word sketch for [word] to understand basic usage patterns"
2. "Find thesaurus entries to explore semantic field"
3. "Search concordances for specific usage contexts"
4. "Compare with synonyms to understand nuanced differences"

### Workflow 2: Writing Enhancement
1. "Generate wordlist for topic-specific vocabulary"
2. "Find strong collocations for key terms"
3. "Extract typical phrases and expressions"
4. "Analyze register and formality patterns"

### Workflow 3: Linguistic Analysis
1. "Compare usage patterns across different corpora"
2. "Extract keywords characteristic of each corpus"
3. "Analyze frequency distributions over time/domain"
4. "Investigate specific linguistic phenomena with concordances"

## Troubleshooting Common Issues

### Large Response Handling
- The server automatically caches large responses
- Use filtering parameters (pagesize, wlmaxitems) to limit results
- Check the cache directory for full data when needed

### Corpus Selection
- Use `get_corpora` to see available corpora
- Choose appropriate corpus size and recency for your research
- Consider specialized vs general corpora based on your needs

### Query Optimization
- Start with simple queries and add complexity gradually
- Use corpus-specific features when available
- Leverage the server's built-in parameter validation

---

*For technical implementation details, see CLAUDE.md and the project documentation.*