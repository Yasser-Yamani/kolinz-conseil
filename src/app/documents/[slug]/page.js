import { notFound } from "next/navigation";
import { initialDocuments } from "@/lib/demoDocuments";
import InvoiceReview from "./InvoiceReview";

export function generateStaticParams() {
  return initialDocuments.map((document) => ({
    slug: document.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const document = initialDocuments.find((item) => item.slug === slug);

  return {
    title: document
      ? `Vérification ${document.reference}`
      : "Document introuvable",
  };
}

export default async function DocumentPage({ params }) {
  const { slug } = await params;

  const document = initialDocuments.find((item) => item.slug === slug);

  if (!document) {
    notFound();
  }

  return (
    <InvoiceReview key={document.reference} documentId={document.reference} />
  );
}
