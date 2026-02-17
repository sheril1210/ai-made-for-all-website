/**
 * Certificate Verification Page
 * Story 6.8: Public Certificate Verification System
 *
 * This is the main entry point for verifying certificates.
 * Users can enter a certificate number to verify its authenticity.
 */

import { Metadata } from 'next';
import CertificateVerificationForm from '@/components/certificates/CertificateVerificationForm';

export const metadata: Metadata = {
    title: 'Verify Certificate | AI Made For All',
    description: 'Verify the authenticity of a certificate issued by AI Made For All.',
};

export default function VerifyPage() {
    return <CertificateVerificationForm />;
}
