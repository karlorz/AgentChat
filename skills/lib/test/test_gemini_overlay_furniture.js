#!/usr/bin/env node
'use strict';

/**
 * Gemini empty-state greeting must not fail overlay_check.
 * Live 2026-12-03: "你有什麼需要幫手？" sits in [class*="overlay"].
 */
const assert = require('assert');
const path = require('path');

const gemini = require(path.join(__dirname, '../providers/adapters/gemini.js'));

const GREETINGS = [
    '你有什麼需要幫手？',
    '你有什么需要帮忙？',
    'What do you need help with?',
    'How can I help you today?',
];

const patterns = gemini.skipOverlayPatterns || [];
assert.ok(patterns.length > 0, 'skipOverlayPatterns required');
for (const text of GREETINGS) {
    assert.ok(
        patterns.some((p) => p.test(text)),
        `empty-state greeting must match skipOverlayPatterns: ${text}`
    );
}
assert.strictEqual(gemini.skipUndismissableFurniture, true);

console.log('PASS test_gemini_overlay_furniture');
process.exit(0);
