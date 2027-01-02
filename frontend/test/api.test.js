import test from 'node:test';
import assert from 'node:assert/strict';

if (!globalThis.localStorage) {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
}

const { followApi } = await import('../src/auth/api.js');

test('followApi.getFeed unwraps paginated response content into an array', async () => {
  const originalFetch = globalThis.fetch;
  const mockPosts = [{ id: 'p1', title: 'Hello', content: 'World' }];

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({
      content: mockPosts,
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    }),
  });

  try {
    const result = await followApi.getFeed();
    assert.deepEqual(result, mockPosts);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
