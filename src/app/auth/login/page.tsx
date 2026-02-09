import { redirect } from 'next/navigation';

export default function AuthLoginRedirect() {
    // This is a safety redirect to catch any legacy or incorrect links pointing to /auth/login
    // until the root cause is identified.
    redirect('/login');
}
