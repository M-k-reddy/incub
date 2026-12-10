// Guarantees tests never run without the test environment loaded.
process.env.JWT_SECRET ??= 'test-secret';
process.env.JWT_EXPIRES_IN ??= '1h';
