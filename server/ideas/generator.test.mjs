import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crc32,deflateSync} from 'node:zlib';
import {createGenerator} from './generator.mjs';

function png(w=1024,h=w){
  function chunk(type,bytes){
    const head=Buffer.alloc(8),end=Buffer.alloc(4);
    head.writeUInt32BE(bytes.length);head.write(type,4);
    end.writeUInt32BE(crc32(bytes,crc32(head.subarray(4))));
    return Buffer.concat([head,bytes,end]);
  }
  const ihdr=Buffer.alloc(13);
  ihdr.writeUInt32BE(w);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=6;
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),
    chunk('IDAT',deflateSync(Buffer.alloc((4*w+1)*h))),chunk('IEND',Buffer.alloc(0))
  ]).toString('base64');
}
const data=b64=>'data:image/png;base64,'+b64;
const art=png(),guide=data(png(64)),reference=data(png(96,48)),prompt='Folded prism with two sets of rays';
function setup(config={}) {
  const requests=[],quotes=[];
  const generate=createGenerator({
    apiKey:'unit-test-only',model:'gpt-image-2.6-flare',
    authorize:async meta=>{quotes.push(meta);return true},
    fetchImpl:async(url,opts)=>{
      const body=JSON.parse(opts.body);
      requests.push({url,body});
      return Response.json({data:Array.from({length:body.n},()=>({b64_json:art}))});
    },...config
  });
  return {generate,requests,quotes};
}
test('text-only produces exactly the requested batch in a single request',async()=>{
  const {generate,requests,quotes}=setup();
  const out=await generate({prompt,count:4});
  assert.equal(out.length,4);
  assert.deepEqual(out[1],{name:'Idea 2',src:data(art)});
  assert.equal(requests.length,1);
  assert.equal(quotes[0].count,4);
  assert.equal(requests[0].url,'https://api.openai.com/v1/images/generations');
  assert.equal(requests[0].body.quality,'low');
  assert.equal(requests[0].body.output_format,'png');
  assert.ok(!('images' in requests[0].body));
});
test('the allowed area is an image reference with a role and never an API cutout mask',async()=>{
  const {generate,requests,quotes}=setup();
  await generate({prompt,guide,mask:guide,reference});
  const {url,body}=requests[0];
  assert.equal(url,'https://api.openai.com/v1/images/edits');
  assert.deepEqual(body.images,[guide,guide,reference].map(image_url=>({image_url})));
  assert.ok(!('mask' in body));
  assert.deepEqual(quotes[0].inputImages.map(i=>i.role),['guide','mask','reference']);
  assert.equal(body.n,1);
  assert.match(body.prompt,/Image 3 is the previous design/);
});
test('invalid fields, sizes, counts and remote sources fail before approval or fetch',async()=>{
  const {generate,requests,quotes}=setup();
  for(const bad of [{count:0},{count:5},{count:1.2},{prompt:'  '},{photo:guide},
    {guide:'https://invalid.example/p.png'},{reference:'data:image/png;base64,aabb'},
    {guide:reference},{guide,mask:data(png(32))}]){
    await assert.rejects(generate({prompt,...bad}));
  }
  assert.equal(requests.length+quotes.length,0);
});
test('authorization, cancellation and configuration fail closed',async()=>{
  assert.throws(()=>setup({authorize:undefined}));
  assert.throws(()=>setup({apiKey:''}));
  assert.throws(()=>setup({model:'other'}));
  for(const value of [0,false,undefined,'yes']){
    const {generate,requests}=setup({authorize:()=>value});
    await assert.rejects(generate({prompt}),/not approved/);
    assert.equal(requests.length,0);
  }
  const {generate,requests}=setup();
  await assert.rejects(generate({prompt,signal:AbortSignal.abort()}));
  assert.equal(requests.length,0);
});
test('malformed, partial and refused responses do not retry or echo private details',async()=>{
  for(const mock of [Response.json({data:[]}),Response.json({data:[{b64_json:png(24)}]}),
      Response.json({data:[{url:'remote'}]}),new Response('private details',{status:429}),
      new Response('{',{headers:{'Content-Type':'application/json'}})]){
    let calls=0;
    const {generate}=setup({fetchImpl:async()=>{calls++;return mock}});
    await assert.rejects(generate({prompt}),e=>!e.message.includes('private details'));
    assert.equal(calls,1);
  }
});
