module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleFileExtensions: ['ts', 'js'],
  transform: {
    '^.+\.ts$': ['ts-jest', {
      tsconfig: '<rootDir>/tsconfig.spec.json',
    }],
  },
  testMatch: ['**/*.spec.ts'],
  moduleNameMapper: {
    '^@liveops/shared$': '<rootDir>/../../packages/shared/src/index.ts',
  },
};