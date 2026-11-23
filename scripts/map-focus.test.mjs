/** PURPOSE: Verify fitting ordinary and date-line plots without involving a map provider. */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {focusBounds} from '@/lib/map-focus'
test('focus bounds cover point, circle, polygon and multipart positions',()=>{
 assert.deepEqual(focusBounds([[-63,-9.9]]),[-63,-9.9,-63,-9.9])
 assert.deepEqual(focusBounds([[-64,-10],[-62,-10],[-63,-11],[-63,-9]]),[-64,-11,-62,-9])
 assert.deepEqual(focusBounds([[-63,-9],[-62,-10],[-64,-11],[-63,-9]]),[-64,-11,-62,-9])
 assert.deepEqual(focusBounds([[-63,-9],[-62,-10],[-61,-11],[-60,-12]]),[-63,-12,-60,-9])
})
test('date-line bounds stay close, and absent or invalid geometry has no target',()=>{
 const b=focusBounds([[179,-10],[-179,-11]])
 assert.deepEqual(b,[179,-11,181,-10])
 assert.equal(focusBounds([]),null)
 assert.equal(focusBounds([[NaN,0],[0,91]]),null)
})
