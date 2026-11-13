import { test } from 'node:test'
import assert from 'node:assert/strict'

test('deliberately failing, to see CI fail (plan 2, task 6); reverted next', () => assert.fail('planted'))
