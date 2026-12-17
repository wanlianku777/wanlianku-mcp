#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { pathToFileURL, fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';

export const versions = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const object = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const text = description => ({ type: 'string', description });
const operation = text('从 wlk_catalog 取得的操作编号');
const argsJson = text('客户端不能填写动态对象时使用：把 path/query/body/files 参数编码为 JSON 对象字符串，例如 {"query":{"page":2}} 或 {"body":{"message":true}}。与 arguments 二选一，字段以 wlk_describe 为准。');
const args = object({path:{type:'object',description:'路径中的记录编号'},query:{type:'object',description:'查询参数'},body:{type:'object',description:'现有业务接口接受的提交字段'},files:{type:'object',description:'图片接口可传 file: {name: "image.jpg", base64: "..."}，沿用原上传校验'}});
export const tools = [
  { name:'wlk_catalog', description:'按模块发现当前账号可用的万联库功能。会员、价格、业务额度沿用原账号。domain 可选 opportunities/enterprise/messages/commerce/wallet/wishes/box/treasure/invites/radar/discovery/account/media。', inputSchema:object({domain:text('可选模块')}) },
  { name:'wlk_describe', description:'查询操作的接口参数提示、权限和执行方式。read 可直接查询；write 在当前账号可用功能内直接执行；handoff 需要本人在原页面继续。', inputSchema:object({operation},['operation']) },
  { name:'wlk_read', description:'调用当前账号的查询功能；服务端拒绝借此执行写操作、扣除联系权益或绕过本人验证。', inputSchema:object({operation,arguments:args,arguments_json:argsJson},['operation']) },
  { name:'wlk_prepare', description:'为发布、修改、联系、发送消息、购买、转账、提现、活动等操作准备幂等请求，返回 action_id 后直接调用 wlk_execute，无需跳转确认。相同请求重试必须复用 request_key。', inputSchema:object({operation,arguments:args,arguments_json:argsJson,request_key:text('8—100 位唯一请求编号，字母数字下划线或短横线')},['operation','request_key']) },
  { name:'wlk_execute', description:'执行当前账号可用功能内已准备的操作，无需逐次人工确认。只能传 action_id，修改内容应重新准备。重复调用返回同一次结果；executing/uncertain 不要另建请求重复执行，先查原业务记录。', inputSchema:object({action_id:text('准备操作返回的 action_id')},['action_id']) },
  { name:'wlk_status', description:'查询本人连接下的操作状态和业务返回结果。completed 表示接口已处理，仍须检查 result.response 的业务成功或失败状态。', inputSchema:object({action_id:text('操作编号')},['action_id']) },
  { name:'wlk_continue', description:'取得本人继续完成登录验证、真实阅读/浏览等流程的链接；不代造验证结果或活动心跳。', inputSchema:object({operation},['operation']) },
].map(tool=>({...tool, annotations:{readOnlyHint:['wlk_catalog','wlk_describe','wlk_read','wlk_status','wlk_continue'].includes(tool.name), openWorldHint:true}}));

export function endpoint(raw) {
  const url = new URL(raw || 'https://api-new.wanlianku.com/api/v1/mcp/gateway');
  if (url.username || url.password || url.search || url.hash) throw Error('Gateway URL cannot contain credentials or query parameters');
  if (url.protocol !== 'https:' && !(['localhost','127.0.0.1','[::1]'].includes(url.hostname) && url.protocol === 'http:')) throw Error('HTTPS is required');
  return url.href;
}

export function businessError(data) {
  const result = data?.result ?? data;
  if (Number(result?.http_status) >= 400) return true;
  const code = result?.response?.code;
  return code !== undefined && Number(code) !== 200;
}

function validInput(value, schema) {
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    if (schema.required?.some(key => !Object.hasOwn(value, key))) return false;
    if (schema.additionalProperties === false && Object.keys(value).some(key => !Object.hasOwn(schema.properties, key))) return false;
    return Object.entries(schema.properties ?? {}).every(([key, child]) => !Object.hasOwn(value, key) || validInput(value[key], child));
  }
  return schema.type !== 'string' || typeof value === 'string';
}

export async function handle(message, invoke) {
  if (!message || message.jsonrpc !== '2.0' || typeof message.method !== 'string' || Array.isArray(message)) return {jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid Request'}};
  if (!Object.hasOwn(message,'id')) return null;
  if (typeof message.id !== 'string' && !Number.isInteger(message.id)) return {jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request ID'}};
  const meta=message.params?._meta, requested=meta?.['io.modelcontextprotocol/protocolVersion'];
  const modern=Boolean(requested);
  if (modern && !versions.includes(requested)) return {jsonrpc:'2.0',id:message.id,error:{code:-32022,message:'Unsupported protocol version',data:{requested,supported:versions}}};
  if (modern && (!meta['io.modelcontextprotocol/clientInfo'] || !meta['io.modelcontextprotocol/clientCapabilities'])) return {jsonrpc:'2.0',id:message.id,error:{code:-32602,message:'Required client metadata is missing'}};
  const reply = result => ({jsonrpc:'2.0',id:message.id,result:modern?{resultType:'complete',...result}:result});
  if (message.method === 'server/discover') return reply({resultType:'complete',supportedVersions:versions,capabilities:{tools:{}},_meta:{'io.modelcontextprotocol/serverInfo':{name:'wanlianku',version:'1.1.0'}}});
  if (message.method === 'initialize') return reply({protocolVersion:versions.slice(1).includes(message.params?.protocolVersion)?message.params.protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'wanlianku',version:'1.1.0'}});
  if (message.method === 'ping') return reply({});
  if (message.method === 'tools/list') return reply({tools});
  if (message.method !== 'tools/call') return {jsonrpc:'2.0',id:message.id,error:{code:-32601,message:'Method not found'}};
  const tool = tools.find(t=>t.name === message.params?.name);
  if (!tool) return {jsonrpc:'2.0',id:message.id,error:{code:-32602,message:'Unknown tool'}};
  const input = message.params.arguments ?? {};
  if (!validInput(input, tool.inputSchema)) return {jsonrpc:'2.0',id:message.id,error:{code:-32602,message:'Invalid tool arguments'}};
  try {
    const data = await invoke({ ...input, command:tool.name.slice(4) });
    return reply({content:[{type:'text',text:JSON.stringify(data)}],isError:businessError(data)});
  } catch (error) {
    return reply({content:[{type:'text',text:error.message}],isError:true});
  }
}

async function main() {
  const url=endpoint(process.env.WANLIANKU_GATEWAY_URL);
  let token=(process.env.WANLIANKU_API_TOKEN || process.env.WANLIANKU_MCP_TOKEN || '').replace(/^Bearer\s+/i,'').trim();
  if (!/^(?:wlk_mcp_[a-f0-9]{64}|[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.test(token)) throw Error('账号凭证缺失或格式无效，请登录万联库，在“我的 API”中重新复制 MCP 配置');
  const expiration = value => { try { return JSON.parse(Buffer.from(value.split('.')[1], 'base64url')).exp || 0; } catch { return 0; } };
  const cacheAllowed = !process.env.WANLIANKU_GATEWAY_URL || Boolean(process.env.WANLIANKU_MCP_SESSION_DIR);
  const cacheRoot = process.env.WANLIANKU_MCP_SESSION_DIR || (process.platform === 'win32' ? path.join(path.dirname(fileURLToPath(import.meta.url)), '.wanlianku-sessions') : path.join(os.homedir(), '.local/share/wanlianku-mcp'));
  const cacheFile = path.join(cacheRoot, createHash('sha256').update(url+'|'+token).digest('hex')+'.json');
  if (cacheAllowed) {
    try { const saved=JSON.parse(await fs.readFile(cacheFile,'utf8')); if(saved.gateway===url && expiration(saved.token)>expiration(token))token=saved.token; } catch { /* first connection */ }
  }
  let renewAttemptAt=0;
  const renew=async()=>{
    if (!cacheAllowed || !expiration(token) || expiration(token)-Date.now()/1000>30*86400 || Date.now()-renewAttemptAt<3600000) return;
    renewAttemptAt=Date.now();
    try {
      const sessionUrl=new URL(url);sessionUrl.pathname=sessionUrl.pathname.replace(/gateway$/, 'session');
      const r=await fetch(sessionUrl,{method:'POST',redirect:'error',headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
      if(!r.ok)return;
      const payload=await r.json();
      if(Number(payload.code)!==200 || expiration(payload.data?.token)<=expiration(token))return;
      token=payload.data.token;
      await fs.mkdir(cacheRoot,{recursive:true,mode:0o700});
      const temporary=cacheFile+'.'+process.pid+'.tmp';
      await fs.writeFile(temporary,JSON.stringify({gateway:url,token}),{mode:0o600});
      await fs.rename(temporary,cacheFile);
    } catch { /* Keep a valid session if renewal is temporarily unavailable. Never log credentials. */ }
  };
  const invoke = async body => {
    await renew();
    const response=await fetch(url,{method:'POST',redirect:'error',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(120000)});
    let payload; try { payload=await response.json(); } catch { throw Error(`万联库响应异常 (${response.status})`); }
    if (!response.ok || Number(payload.code)!==200) throw Error(payload.message || `请求失败 (${response.status})`);
    return payload.data;
  };
  const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
  // Serialized input prevents accidental bursts; business idempotency is enforced on the server.
  for await (const line of lines) {
    let result;
    try { if(Buffer.byteLength(line)>16*1024*1024) throw Error('Request too large'); result=await handle(JSON.parse(line),invoke); }
    catch { result={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON request'}}; }
    if(result) process.stdout.write(JSON.stringify(result)+'\n');
  }
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) main().catch(error=>{process.stderr.write(error.message+'\n');process.exitCode=1;});
