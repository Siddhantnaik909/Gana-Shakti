export const MAX_IMAGE_BYTES=5*1024*1024;
export const MAX_BULK_IMAGES=100;
export type UploadedImage={filename:string;path:string;size:number;createdAt:string};
export function imageUpdates(items:{path:string;slug:string}[]){
 const grouped=new Map<string,string[]>();
 for(const item of items){const slug=item.slug.trim();if(!slug)continue;if(slug.length>180||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error(`Invalid product slug: ${slug}`);if(!/^\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(item.path))throw Error("Choose an uploaded image.");const images=grouped.get(slug)||[];if(!images.includes(item.path))images.push(item.path);if(images.length>12)throw Error(`Use at most 12 images for ${slug}.`);grouped.set(slug,images);}
 if(!grouped.size)throw Error("Enter an existing product slug beside at least one selected image.");
 return {schemaVersion:1,kind:"gana-shakti-products",products:[...grouped].map(([slug,images])=>({slug,images}))};
}
