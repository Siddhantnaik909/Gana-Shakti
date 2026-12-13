import {redirect} from "next/navigation";
import {getAdmin} from "@/lib/cms/auth";
import {LoginForm} from "@/components/admin/login-form";
export default async function LoginPage({searchParams}:{searchParams:Promise<{error?:string}>}){if(await getAdmin())redirect("/admin");const error=(await searchParams).error;const errors:Record<string,string>={invalid:"The email or password is incorrect.",rate:"Too many attempts. Please try again in 15 minutes.",missing:"Enter your email and password."};return <LoginForm error={error?errors[error]:undefined}/>;}
