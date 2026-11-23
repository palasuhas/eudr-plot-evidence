/** PURPOSE: Verify panes keep bounds under short and narrow containers.
 * SUMMARY: Preferred sizes remain reversible after temporary clamping.
 * THE DETAIL, FOR DEVELOPERS: Tests the shared numeric contract, independent of CSS.
 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {paneLimits,clampSize} from '../src/lib/pane-size.ts'
test('pane bounds reserve the neighbour and agree when space runs out',()=>{
 assert.deepEqual(paneLimits(1000,352,288),{min:288,max:648});
 assert.deepEqual(paneLimits(500,352,288),{min:148,max:148});
 assert.deepEqual(paneLimits(100,352,288),{min:0,max:0});
 assert.deepEqual(paneLimits(1920,560,180,360),{min:180,max:360});
});
test('clamping preserves a preferred size for a later larger container',()=>{
 const preferred=600;
 assert.equal(clampSize(preferred,288,400),400);assert.equal(clampSize(preferred,288,800),600);
 assert.equal(clampSize(NaN,180,360),180);assert.equal(clampSize(-50,180,360),180);
});
