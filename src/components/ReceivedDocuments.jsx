"use client";

import Link from "next/link";
import { useDemo } from "@/components/DemoProvider";
import styles from "./ReceivedDocuments.module.css";

export default function ReceivedDocuments() {
  const { receivedDocuments } = useDemo();

  return (
    <section
      id="reception"
      className={styles.section}
      aria-labelledby="reception-heading"
    >
      <div className={styles.heading}>
        <div>
          <p>RÉCEPTION LOCALE</p>
          <h2 id="reception-heading">Documents importés</h2>
        </div>

        <span className={styles.count}>{receivedDocuments.length}</span>
      </div>

      {receivedDocuments.length === 0 ? (
        <div className={styles.empty}>
          <p>Aucun document importé pendant cette session.</p>
          <Link href="/documents/importer">Ajouter un document →</Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {receivedDocuments.map((document) => (
            <li key={document.id} className={styles.item}>
              <span className={styles.fileType} aria-hidden="true">
                {document.type === "application/pdf" ? "PDF" : "IMG"}
              </span>

              <div className={styles.identity}>
                <h3>{document.name}</h3>
                <p>
                  {document.company}
                  {" · "}
                  {(document.size / 1024 / 1024).toFixed(2)} Mo
                </p>
              </div>

              <span className={styles.status}>
                À traiter · OCR non connecté
              </span>

              <a
                href={document.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.openButton}
                aria-label={`Ouvrir ${document.name} dans un nouvel onglet`}
              >
                Ouvrir <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <p className={styles.note}>
        Fichiers conservés dans ce navigateur jusqu’à l’actualisation de la
        page. Aucune extraction effectuée.
      </p>
    </section>
  );
}
