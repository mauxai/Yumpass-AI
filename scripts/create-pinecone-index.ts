import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.development or .env.production
dotenv.config({ path: path.resolve(process.cwd(), '.env.development') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.production') });

async function main() {
  const apiKey = process.argv[2] || process.env.PINECONE_API_KEY;
  const indexName = process.argv[3] || process.env.PINECONE_INDEX || 'assam-ai-knowledge';

  if (!apiKey) {
    console.error('\x1b[31m%s\x1b[0m', 'Error: Pinecone API key is required.');
    console.log('Usage: npx tsx scripts/create-pinecone-index.ts <PINECONE_API_KEY> [INDEX_NAME]');
    console.log('Or set PINECONE_API_KEY in your .env.development file.');
    process.exit(1);
  }

  const pc = new Pinecone({ apiKey });

  console.log(`Checking Pinecone indexes for "${indexName}"...`);
  const existingIndexes = await pc.listIndexes();
  const exists = existingIndexes.indexes?.some((idx) => idx.name === indexName);

  if (exists) {
    console.log('\x1b[32m%s\x1b[0m', `✓ Index "${indexName}" already exists!`);
    const desc = await pc.describeIndex(indexName);
    console.log(`Status: ${desc.status?.state}, Host: ${desc.host}, Dimension: ${desc.dimension}, Metric: ${desc.metric}`);
    return;
  }

  console.log(`Creating Serverless Vector Index "${indexName}" (1536 dim, cosine, aws/us-east-1)...`);
  await pc.createIndex({
    name: indexName,
    dimension: 1536,
    metric: 'cosine',
    spec: {
      serverless: {
        cloud: 'aws',
        region: 'us-east-1',
      },
    },
    suppressConflicts: true,
    waitUntilReady: true,
  });

  const desc = await pc.describeIndex(indexName);
  console.log('\x1b[32m%s\x1b[0m', `✓ Successfully created index "${indexName}"!`);
  console.log(`Host: ${desc.host}`);
  console.log(`Status: ${desc.status?.state}`);
}

main().catch((err) => {
  console.error('\x1b[31m%s\x1b[0m', 'Failed to create index:', err.message || err);
  process.exit(1);
});
