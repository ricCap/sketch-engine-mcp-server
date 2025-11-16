# Testing Documentation

This document describes the comprehensive test suite for the Sketch Engine MCP Server.

## Test Architecture

The project includes three types of tests:

### 1. Unit Tests (`client.test.ts`)
- **Purpose**: Test the SketchEngineClient class in isolation
- **Coverage**: All 8 API methods (getCorpusInfo, getWordlist, getConcordance, etc.)
- **Mocking**: Uses jest.mock() to mock the openapi-fetch module
- **Focus**: Input validation, API call parameters, error handling

### 2. Integration Tests (`mcp-server.test.ts`)
- **Purpose**: Test the MCP server tools end-to-end
- **Coverage**: All 8 MCP tools with realistic parameters
- **Mocking**: Mocks the SketchEngineClient and file system operations
- **Focus**: Tool parameter validation, response formatting, error propagation

### 3. Utility Tests (`caching.test.ts`)
- **Purpose**: Test caching and response management utilities
- **Coverage**: Cache key generation, token estimation, response sizing
- **Focus**: Performance optimization features

## Test Setup

### Dependencies
```json
{
  "@jest/globals": "^29.7.0",
  "@types/jest": "^30.0.0",
  "jest": "^29.7.0",
  "jest-coverage-badges": "^1.1.2",
  "ts-jest": "^29.4.1"
}
```

### Configuration
- **Framework**: Jest with TypeScript support via ts-jest
- **Modules**: ESM modules with proper .js extension handling
- **Environment**: Node.js environment for server-side testing

## Test Data

### Mock Responses (`test-utils.ts`)
Comprehensive mock data covering all API endpoints:

- **Corpus Info**: Metadata, token counts, available attributes
- **Wordlist**: Frequency data with Items array structure
- **Concordance**: KWIC format with Left/Kwic/Right structure
- **Word Sketch**: Grammatical relations with score data
- **Corpora**: List of available corpora with metadata
- **Frequency Distribution**: Multi-level frequency analysis
- **Keywords**: Comparative keyword analysis
- **Collocations**: Collocation strength scores

### Test Parameters
Realistic parameters matching the OpenAPI specification:
- Required fields properly set (corpname, q, lemma, etc.)
- Optional parameters with sensible defaults
- Format specifications (json/txt)
- New parameter structure for frequency distribution (ml1attr, ml1ctx)

## Key Testing Features

### 1. OpenAPI Compliance
Tests verify that all parameters match the official Sketch Engine OpenAPI specification, including:
- Updated frequency distribution parameters (ml1attr/ml1ctx vs deprecated fcrit)
- Correct endpoint paths and parameter names
- Proper handling of optional vs required parameters

### 2. Error Handling
Comprehensive error testing:
- API errors (4xx/5xx responses)
- Network timeouts and connection failures
- Invalid parameters and missing required fields
- Various error response formats (string, object, structured)

### 3. Response Caching
Tests for the smart caching system:
- Cache key generation with parameter consistency
- Token count estimation for response sizing
- Large response handling and summarization
- Cache file operations and error resilience

### 4. Type Safety
Full TypeScript integration:
- Generated types from OpenAPI specification
- Type-safe mock objects and assertions
- Compile-time validation of test parameters

## Running Tests

### Basic Test Execution
```bash
# Run all tests
npm test

# Run with watch mode
npm run test:watch

# Run specific test suites
npm test -- --testNamePattern="caching"
npm test -- --testNamePattern="client"
```

### Coverage Reports
```bash
# Generate coverage report
npm run test:coverage

# Generate coverage badges
npm run test:coverage:badges
```

## Test Organization

### File Structure
```
src/__tests__/
├── test-utils.ts      # Mock data and utilities
├── client.test.ts     # SketchEngineClient unit tests
├── mcp-server.test.ts # Integration tests
└── caching.test.ts    # Utility function tests
```

### Test Naming Convention
- **Describe blocks**: Group by component/feature
- **Test descriptions**: Use "should [expected behavior]" format
- **Mock naming**: Prefix with "mock" (mockClient, mockResponses)

## Testing Challenges & Solutions

### 1. ESM Module Mocking
**Challenge**: Jest ESM mocking with TypeScript
**Solution**: Used jest.mock() with __esModule: true configuration

### 2. OpenAPI Type Integration
**Challenge**: Matching generated types with test mocks
**Solution**: Created type-safe test parameters matching OpenAPI spec

### 3. MCP Server Testing
**Challenge**: Testing server handlers without full server startup
**Solution**: Direct client testing with comprehensive mocking

### 4. Response Size Management
**Challenge**: Testing large response caching logic
**Solution**: Token estimation functions with configurable thresholds

## Continuous Improvement

### Future Enhancements
1. **E2E Tests**: Integration with real Sketch Engine API using test credentials
2. **Performance Tests**: Response time and memory usage benchmarks
3. **Contract Tests**: Validate against live OpenAPI specification
4. **Snapshot Tests**: API response format validation

### Test Metrics
- **Coverage Target**: 80%+ for statements, branches, functions, lines
- **Test Count**: 16+ test cases across all components
- **Mock Complexity**: Full API endpoint coverage with realistic data

## Troubleshooting

### Common Issues
1. **Module Resolution**: Ensure .js extensions in imports
2. **Type Errors**: Check OpenAPI type alignment with mock data
3. **Async Tests**: Use proper await/async patterns
4. **Mock Cleanup**: Clear mocks between test runs

This comprehensive test suite ensures the reliability and maintainability of the Sketch Engine MCP Server while providing a foundation for future development and API updates.