"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/DemoProvider";
import styles from "./import.module.css";

const allowedTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const maximumSize = 20 * 1024 * 1024;

export default function ImportPage() {
  const inputRef = useRef(null);
  const objectUrlRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  const { documents, receiveDocument } = useDemo();
  const [receivedId, setReceivedId] = useState(null);
  const [client, setClient] = useState("");

  const clientNames = [
    ...new Set(documents.map((document) => document.company)),
  ].sort((a, b) => a.localeCompare(b, "fr"));

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  function selectFile(event) {
    const file = event.target.files?.[0];

    // Allow the same file to be selected again.
    event.target.value = "";

    if (!file) return;

    if (!allowedTypes.includes(file.type)) {
      setError("Choisissez un PDF ou une image JPG, PNG ou WebP.");
      return;
    }

    if (file.size === 0) {
      setError("Ce fichier est vide. Choisissez un autre document.");
      return;
    }

    if (file.size > maximumSize) {
      setError("Le fichier dépasse la limite de 20 Mo.");
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;

    setPreview({
      file,
      name: file.name,
      type: file.type,
      size: (file.size / 1024 / 1024).toFixed(2),
      url,
    });

    setReceivedId(null);

    setError("");
  }

  function removeFile() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setPreview(null);
    setReceivedId(null);
    setError("");
    inputRef.current?.focus();
  }

  function addToClient() {
    if (!preview || !client || receivedId) return;

    const id = receiveDocument(preview.file, client);

    if (!id) {
      setError(
        "Le document n’a pas pu être ajouté. Vérifiez le fichier et le dossier client.",
      );
      return;
    }

    setReceivedId(id);
    setError("");
  }

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>
          <span aria-hidden="true">←</span>
          Espace cabinet
        </Link>

        <span className={styles.demoBadge}>DÉMONSTRATION</span>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>RÉCEPTION DES PIÈCES</p>
          <h1>Ajouter un document.</h1>
          <p>
            Ouvrez une facture pour vérifier sa lisibilité avant le traitement.
          </p>
        </div>

        <div className={styles.layout}>
          <section className={styles.controls} aria-labelledby="choose-heading">
            <div className={styles.stepLabel}>
              <span>01</span>
              DOCUMENT SOURCE
            </div>

            <h2 id="choose-heading">Choisir une pièce</h2>

            <p className={styles.description}>
              Utilisez un document fictif pour cette démonstration.
            </p>

            <div className={styles.clientSelection}>
              <label htmlFor="document-client">Dossier client</label>

              <div className={styles.selectWrapper}>
                <select
                  id="document-client"
                  value={client}
                  onChange={(event) => {
                    setClient(event.target.value);
                    setReceivedId(null);
                  }}
                  aria-describedby="client-help"
                >
                  <option value="">Choisir un client</option>

                  {clientNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>

              <p id="client-help">
                Choisissez le client concerné par cette pièce.
              </p>
            </div>

            <label className={styles.filePicker}>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={selectFile}
                aria-describedby="file-help file-error"
              />

              <span className={styles.uploadIcon} aria-hidden="true">
                ↑
              </span>

              <strong>
                {preview ? "Changer le document" : "Parcourir les fichiers"}
              </strong>

              <span id="file-help">PDF, JPG, PNG ou WebP · 20 Mo maximum</span>
            </label>

            <p id="file-error" className={styles.error} role="alert">
              {error}
            </p>

            {preview && (
              <div className={styles.fileDetails}>
                <div>
                  <strong>{preview.name}</strong>
                  <span>{preview.size} Mo · Ouvert localement</span>
                  <span className={styles.assignedClient}>
                    {client
                      ? `Dossier sélectionné : ${client}`
                      : "Aucun dossier sélectionné"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={removeFile}
                  className={styles.removeButton}
                >
                  Retirer
                </button>
              </div>
            )}

            <div className={styles.saveArea}>
              <button
                type="button"
                className={styles.saveButton}
                onClick={addToClient}
                disabled={!preview || !client || Boolean(receivedId)}
              >
                <span>
                  {receivedId ? "Document enregistré" : "Ajouter au dossier"}
                </span>

                <span className={styles.saveIcon} aria-hidden="true">
                  {receivedId ? "✓" : "→"}
                </span>
              </button>

              <div role="status" aria-live="polite">
                {receivedId && (
                  <p className={styles.savedMessage}>
                    Le document est disponible dans la réception de {client}.
                  </p>
                )}
              </div>

              {receivedId && (
                <Link href="/#reception" className={styles.queueLink}>
                  Voir les documents reçus →
                </Link>
              )}
            </div>

            <div className={styles.explanation}>
              <span className={styles.localDot} aria-hidden="true" />
              <div>
                <strong>Enregistrement de démonstration</strong>
                <p>
                  Le fichier reste en mémoire dans votre navigateur. Il n’est
                  envoyé à aucun serveur. Actualiser la page réinitialise les
                  documents reçus.
                </p>
              </div>
            </div>

            <div className={styles.nextStep}>
              <span>ÉTAPE SUIVANTE</span>
              <h3>Extraire les informations</h3>
              <p>
                Le service OCR sera connecté ici pour lire la facture et
                préparer les champs à vérifier.
              </p>
              <span className={styles.pendingBadge}>OCR non connecté</span>
            </div>
          </section>

          <section className={styles.preview} aria-labelledby="preview-heading">
            <div className={styles.previewHeader}>
              <h2 id="preview-heading">Aperçu du document</h2>
              <span>
                {preview ? client || "Dossier à sélectionner" : "Aucun fichier"}
              </span>
            </div>

            <div className={styles.previewBody}>
              {!preview ? (
                <div className={styles.empty}>
                  <div className={styles.paperShape} aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <h3>Votre document apparaîtra ici.</h3>
                  <p>Choisissez un fichier pour consulter son contenu.</p>
                </div>
              ) : preview.type === "application/pdf" ? (
                <div className={styles.pdfWrapper}>
                  <iframe
                    key={preview.url}
                    src={preview.url}
                    title={`Aperçu du PDF : ${preview.name}`}
                    className={styles.pdf}
                  />

                  <a
                    href={preview.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.openFile}
                  >
                    Ouvrir le PDF dans un nouvel onglet ↗
                  </a>
                </div>
              ) : (
                <div className={styles.imageWrapper}>
                  {/* Local blob preview: deliberately uses a native image. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={preview.url}
                    src={preview.url}
                    alt={`Document sélectionné : ${preview.name}`}
                    className={styles.image}
                    onError={() =>
                      setError(
                        "Cette image ne peut pas être affichée. Essayez un autre fichier.",
                      )
                    }
                  />
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
