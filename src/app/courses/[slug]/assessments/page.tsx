import { redirect } from 'next/navigation'

interface PageProps {
    params: {
        slug: string
    }
}

export default function AssessmentsRedirect({ params }: PageProps) {
    redirect(`/courses/${params.slug}`)
}
