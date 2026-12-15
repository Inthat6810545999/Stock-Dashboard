import {AuthCard} from '@/components/auth/auth-card';
import '../login/login.css';

export const metadata = {
  title: "Create an Account | TOPPICKSTOCK",
  description: "Create a TOPPICKSTOCK account to save your watchlist.",
  robots: { index: false, follow: true },
};

export default function SignupPage(){return <AuthCard mode="signup"/>}
