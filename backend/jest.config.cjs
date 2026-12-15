module.exports = {
  rootDir: '.',
  testEnvironment: 'node',

  extensionsToTreatAsEsm: ['.ts'],

  moduleFileExtensions: ['ts', 'js', 'json'],

  testMatch: [
    '**/*.spec.ts',
    '**/*.e2e-spec.ts',
  ],

  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        useESM: true,
        tsconfig: 'tsconfig.jest.json',
      },
    ],
  },

  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },

  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/main.ts',
  ],

  coverageDirectory: 'coverage',

  clearMocks: true,

  testTimeout: 30000,
};