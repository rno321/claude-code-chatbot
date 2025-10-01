#!/usr/bin/env node

/**
 * Environment Variables Checker
 * Validates that all required environment variables are set
 */

const required = [
    'ANTHROPIC_API_KEY',
    'PREFECT_API_KEY',
    'PREFECT_WORKSPACE',
    'GITHUB_TOKEN',
    'GITHUB_ORG',
];

const optional = [
    'EXA_API_KEY',
    'DAYTONA_API_URL',
    'DAYTONA_API_KEY',
];

console.log('🔍 Checking environment variables...\n');

let hasErrors = false;

// Check required variables
console.log('Required variables:');
required.forEach(key => {
    if (process.env[key]) {
        console.log(`✅ ${key}`);
    } else {
        console.log(`❌ ${key} - MISSING`);
        hasErrors = true;
    }
});

console.log('\nOptional variables:');
optional.forEach(key => {
    if (process.env[key]) {
        console.log(`✅ ${key}`);
    } else {
        console.log(`⚠️  ${key} - Not set (optional)`);
    }
});

console.log('');

if (hasErrors) {
    console.log('❌ Some required environment variables are missing.');
    console.log('Please set them in your .env.local file.\n');
    console.log('See .env.example for the template.');
    process.exit(1);
} else {
    console.log('✅ All required environment variables are set!');
    process.exit(0);
}

