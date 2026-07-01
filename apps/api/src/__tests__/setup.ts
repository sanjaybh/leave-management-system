import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

/**
 * Boots an in-memory MongoDB instance for each test file's lifecycle
 * (Jest gives every test file its own module registry, so `beforeAll`/
 * `afterAll` here run once per file, not once globally). Note:
 * mongodb-memory-server downloads a MongoDB binary on first use, which
 * requires network access in CI/local dev the first time it runs.
 */
let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

export async function clearDatabase(): Promise<void> {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key]?.deleteMany({});
  }
}
