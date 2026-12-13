import test from "node:test";
import assert from "node:assert/strict";
import {imageUpdates} from "../src/lib/cms/media-json.ts";
import {validateProductJson} from "../src/lib/cms/product-json.ts";
const path=n=>`/uploads/00000000-0000-4000-8000-${String(n).padStart(12,"0")}.png`;
test("image updates group exact slugs, preserve chosen order and omit unassigned images",()=>{
 const data=imageUpdates([{slug:"equipment-b",path:path(2)},{slug:" equipment-a ",path:path(1)},{slug:"equipment-b",path:path(3)},{slug:"equipment-b",path:path(2)},{slug:"",path:path(4)}]);
 assert.deepEqual(data.products,[{slug:"equipment-b",images:[path(2),path(3)]},{slug:"equipment-a",images:[path(1)]}]);assert.equal(validateProductJson(data).ok,true);
});
test("image mapping rejects unsafe slugs, invalid paths and more than 12 images per product",()=>{
 assert.throws(()=>imageUpdates([{slug:"",path:path(1)}]));assert.throws(()=>imageUpdates([{slug:"../equipment",path:path(1)}]));assert.throws(()=>imageUpdates([{slug:"equipment",path:"https://example.com/image.png"}]));assert.throws(()=>imageUpdates(Array.from({length:13},(_,n)=>({slug:"equipment",path:path(n)}))));
});
