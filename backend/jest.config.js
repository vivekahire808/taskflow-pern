export default {
    testEnvironment: 'node',

    transform: {},

    testMatch: [
        '**/tests/**/*.test.js'
    ],

    collectCoverageFrom: [
        'controllers/**/*.js',
        'models/**/*.js',
        'middleware/**/*.js',
        'utils/**/*.js',
        'validators/**/*.js',
        '!**/node_modules/**'
    ],

    coverageDirectory: 'coverage',

    coverageReporters: [
        'text',
        'lcov'
    ]
};