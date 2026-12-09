"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { initialDocuments } from "@/lib/demoDocuments";

const DemoContext = createContext(null);

export default function DemoProvider({ children }) {
  const [documents, setDocuments] = useState(initialDocuments);

  const [activities, setActivities] = useState([]);

  const [receivedDocuments, setReceivedDocuments] = useState([]);
  const receivedUrls = useRef(new Set());

  useEffect(() => {
    const urls = receivedUrls.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function receiveDocument(file, company) {
    const knownClient = documents.some(
      (document) => document.company === company,
    );

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !file ||
      !knownClient ||
      !allowedTypes.includes(file.type) ||
      file.size === 0 ||
      file.size > 20 * 1024 * 1024
    ) {
      return null;
    }

    // Avoid registering the same selected file twice for one client.
    const existing = receivedDocuments.find(
      (document) =>
        document.company === company &&
        document.name === file.name &&
        document.size === file.size &&
        document.lastModified === file.lastModified,
    );

    if (existing) return existing.id;

    const url = URL.createObjectURL(file);
    receivedUrls.current.add(url);

    const document = {
      id: crypto.randomUUID(),
      company,
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
      type: file.type,
      file,
      url,
    };

    setReceivedDocuments((current) => [document, ...current]);

    return document.id;
  }

  function recordActivity(reference, action) {
    const entry = {
      id: crypto.randomUUID(),
      reference,
      action,
      time: new Intl.DateTimeFormat("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date()),
      actor: "Équipe Kolinz · Démonstration",
    };

    setActivities((current) => [entry, ...current]);
  }

  function updateDraft(reference, field, value) {
    const editableFields = ["supplier", "invoiceReference", "invoiceDate"];

    if (!editableFields.includes(field)) return;

    setDocuments((current) =>
      current.map((document) =>
        document.reference === reference && !document.approved
          ? { ...document, [field]: value }
          : document,
      ),
    );
  }

  function approveDocument(reference) {
    const target = documents.find(
      (document) => document.reference === reference,
    );

    if (
      !target ||
      target.approved ||
      !target.supplier?.trim() ||
      !target.invoiceReference?.trim() ||
      !target.invoiceDate
    ) {
      return;
    }

    setDocuments((current) =>
      current.map((document) =>
        document.reference === reference
          ? {
              ...document,
              supplier: document.supplier.trim(),
              invoiceReference: document.invoiceReference.trim(),
              approved: true,
              status: "Prête pour Sage",
              tone: "success",
            }
          : document,
      ),
    );

    recordActivity(reference, "Pièce validée pour préparation Sage");
  }

  function reopenDocument(reference) {
    const target = documents.find(
      (document) => document.reference === reference,
    );

    if (!target || !target.approved) return;

    setDocuments((current) =>
      current.map((document) =>
        document.reference === reference
          ? {
              ...document,
              approved: false,
              status: "À vérifier",
              tone: "warning",
            }
          : document,
      ),
    );

    recordActivity(reference, "Vérification réouverte");
  }

  return (
    <DemoContext.Provider
      value={{
        documents,
        activities,
        receivedDocuments,
        receiveDocument,
        updateDraft,
        approveDocument,
        reopenDocument,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);

  if (!context) {
    throw new Error("useDemo doit être utilisé dans DemoProvider.");
  }

  return context;
}
