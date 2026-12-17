import test from 'node:test';
import assert from 'node:assert/strict';
import {handle, endpoint} from '../wanlianku-mcp.mjs';

const call = (method, params, invoke = assert.fail) =>
  handle({jsonrpc:'2.0', id:1, method, params}, invoke);

test('initialize and discover the seven tools', async () => {
  const hello = await call('initialize', {protocolVersion:'2025-11-25'});
  assert.equal(hello.result.serverInfo.name, 'wanlianku');
  const list = await call('tools/list', {});
  assert.deepEqual(list.result.tools.map(t=>t.name).sort(),
    ['wlk_catalog','wlk_continue','wlk_describe','wlk_execute','wlk_prepare','wlk_read','wlk_status']);
});

test('route a catalog request to a mock gateway', async () => {
  let seen;
  await call('tools/call', {name:'wlk_catalog',arguments:{domain:'opportunities'}},
    input => { seen = input; return {ok:true}; });
  assert.deepEqual(seen, {command:'catalog',domain:'opportunities'});
});

test('reject extra parameters during execution', async () => {
  const response = await call('tools/call', {name:'wlk_execute',arguments:{action_id:'example',amount:3}});
  assert.equal(response.error.code,-32602);
});

test('reject insecure external gateways', () => {
  assert.throws(()=>endpoint('http://example.org/gateway'));
});
