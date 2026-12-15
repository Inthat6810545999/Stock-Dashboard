import {AuthCard} from '@/components/auth/auth-card';
import './login.css';

export const metadata = {
  title: "Log In | TOPPICKSTOCK",
  description: "Sign in to access your TOPPICKSTOCK account and saved watchlists.",
  robots: { index: false, follow: true },
};

export default function LoginPage(){return <AuthCard mode="login"/>}
