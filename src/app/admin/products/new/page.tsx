import {requireAdmin} from "@/lib/cms/auth";
import {ProductEditor} from "@/components/admin/product-editor";
export default async function NewProductPage({searchParams}:{searchParams:Promise<{error?:string}>}){await requireAdmin();const error=(await searchParams).error;return <>{error&&<p className="form-error mb-5" role="alert">{error.slice(0,300)}</p>}<ProductEditor/></>;}
