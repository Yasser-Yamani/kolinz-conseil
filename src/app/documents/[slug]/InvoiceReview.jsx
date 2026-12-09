"use client";

import { useState } from "react";
import Link from "next/link";
import { useDemo } from "@/components/DemoProvider";
import { formatAmount, formatInvoiceDate } from "@/lib/demoDocuments";
import styles from "./review.module.css";

export default function InvoiceReview({ documentId }) {
  const {
    documents,
    activities,
    updateDraft,
    approveDocument,
    reopenDocument,
  } = useDemo();

  const [confirmed, setConfirmed] = useState(false);

  const invoice = documents.find(
    (document) => document.reference === documentId,
  );

  if (!invoice) {
    return (
      <main id="main-content" className={styles.reviewPanel}>
        <h1>Document introuvable</h1>
        <Link href="/">Retour au tableau de bord</Link>
      </main>
    );
  }

  const { supplier, invoiceReference, invoiceDate, approved, source } = invoice;

  const documentActivities = activities.filter(
    (activity) => activity.reference === documentId,
  );

  function handleApprove(event) {
    event.preventDefault();

    if (
      !supplier.trim() ||
      !invoiceReference.trim() ||
      !invoiceDate ||
      !confirmed
    ) {
      return;
    }

    approveDocument(documentId);
  }

  function handleReopen() {
    reopenDocument(documentId);
    setConfirmed(false);
  }

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <Link href="/#documents" className={styles.backLink}>
          <span aria-hidden="true">←</span>
          Documents
        </Link>

        <div className={styles.headerTitle}>
          <strong>{invoice.reference}</strong>
          <span>{invoice.company}</span>
        </div>

        <span className={styles.demoBadge}>DÉMONSTRATION</span>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.workspace}>
        <section className={styles.preview} aria-labelledby="preview-heading">
          <div className={styles.previewToolbar}>
            <h1 id="preview-heading">Document reçu</h1>
            <span>Exemple reconstitué · 1 page</span>
          </div>

          <div className={styles.paperArea}>
            <article
              className={styles.paper}
              aria-label={`Facture fictive ${source.invoiceReference}`}
            >
              <div className={styles.paperTop}>
                <span className={styles.supplierMark}>
                  {source.supplierInitials}
                </span>
                <span className={styles.paperType}>FACTURE</span>
              </div>

              <h2>{source.supplier}</h2>

              <p className={styles.paperMuted}>
                Fournisseur fictif · Document de démonstration
              </p>

              <div className={styles.invoiceDetails}>
                <div>
                  <span>FACTURÉ À</span>
                  <strong>{invoice.company}</strong>
                  <p>Client de démonstration</p>
                </div>

                <div>
                  <span>RÉFÉRENCE</span>
                  <strong>{source.invoiceReference}</strong>
                  <p>Émise le {formatInvoiceDate(source.invoiceDate)}</p>
                </div>
              </div>

              <table className={styles.invoiceTable}>
                <thead>
                  <tr>
                    <th scope="col">Désignation</th>
                    <th scope="col">Qté</th>
                    <th scope="col">Total HT</th>
                  </tr>
                </thead>

                <tbody>
                  {source.lines.map((line) => (
                    <tr key={line.description}>
                      <td>{line.description}</td>
                      <td>{line.quantity}</td>
                      <td>{formatAmount(line.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <dl className={styles.totals}>
                <div>
                  <dt>Total HT</dt>
                  <dd>{formatAmount(source.subtotal)} MAD</dd>
                </div>

                <div>
                  <dt>{source.taxLabel}</dt>
                  <dd>{formatAmount(source.tax)} MAD</dd>
                </div>

                <div className={styles.grandTotal}>
                  <dt>Total TTC</dt>
                  <dd>{formatAmount(source.total)} MAD</dd>
                </div>
              </dl>

              <div className={styles.paperFooter}>
                DOCUMENT FICTIF — SANS VALEUR COMPTABLE
              </div>
            </article>
          </div>
        </section>

        <section
          className={styles.reviewPanel}
          aria-labelledby="review-heading"
        >
          <div className={styles.reviewHeading}>
            <p className={styles.eyebrow}>CONTRÔLE DU DOCUMENT</p>
            <h2 id="review-heading">Vérifier les informations</h2>
            <p>
              Comparez les champs avec la facture avant de valider. L’extraction
              est simulée dans cette démonstration.
            </p>
          </div>

          <div className={styles.statusArea} role="status" aria-live="polite">
            {approved ? (
              <div className={styles.successNotice}>
                <span className={styles.checkIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                </span>

                <div>
                  <strong>Prête pour Sage</strong>
                  <p>Validation simulée. Aucun transfert effectué.</p>
                </div>
              </div>
            ) : (
              <div className={styles.warningNotice}>
                <span className={styles.warningIcon} aria-hidden="true">
                  !
                </span>

                <div>
                  <strong>Référence à confirmer</strong>
                  <p>
                    Vérifiez le numéro de facture sur le document. Ce point de
                    contrôle est un exemple.
                  </p>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleApprove} className={styles.form}>
            <fieldset disabled={approved} className={styles.fields}>
              <legend className="visually-hidden">
                Informations de la facture
              </legend>

              <label className={styles.field}>
                <span>Fournisseur</span>
                <input
                  name="supplier"
                  value={supplier}
                  onChange={(event) =>
                    updateDraft(documentId, "supplier", event.target.value)
                  }
                  required
                  maxLength={120}
                  pattern=".*\S.*"
                  title="Saisissez le nom du fournisseur."
                />
              </label>

              <div className={styles.fieldRow}>
                <label className={styles.field}>
                  <span>Numéro de facture</span>
                  <input
                    name="reference"
                    value={invoiceReference}
                    onChange={(event) =>
                      updateDraft(
                        documentId,
                        "invoiceReference",
                        event.target.value,
                      )
                    }
                    required
                    maxLength={60}
                    pattern=".*\S.*"
                    title="Saisissez une référence."
                  />
                </label>

                <label className={styles.field}>
                  <span>Date de facture</span>
                  <input
                    name="invoiceDate"
                    type="date"
                    value={invoiceDate}
                    onChange={(event) =>
                      updateDraft(documentId, "invoiceDate", event.target.value)
                    }
                    required
                  />
                </label>
              </div>

              <div className={styles.amountSummary}>
                <span>Total TTC du document</span>
                <strong>
                  {formatAmount(source.total)} <small>MAD</small>
                </strong>
                <p>Montant fixe pour ce scénario de démonstration.</p>
              </div>

              <label className={styles.confirmation}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(event) => setConfirmed(event.target.checked)}
                  required
                />
                <span>
                  J’ai vérifié les informations saisies et la référence sur le
                  document.
                </span>
              </label>
            </fieldset>

            <button
              className={`${styles.approveButton} ${
                approved ? styles.approvedButton : ""
              }`}
              type="submit"
              disabled={approved}
            >
              <span>{approved ? "Pièce validée" : "Valider la pièce"}</span>
              <span className={styles.actionIcon} aria-hidden="true">
                {approved ? "✓" : "→"}
              </span>
            </button>

            {approved && (
              <button
                type="button"
                className={styles.reopenButton}
                onClick={handleReopen}
              >
                Reprendre la vérification
              </button>
            )}
          </form>

          <section
            className={styles.activitySection}
            aria-labelledby="activity-heading"
          >
            <div className={styles.activityHeading}>
              <h3 id="activity-heading">Historique de la pièce</h3>
              <span>Cette session</span>
            </div>

            {documentActivities.length === 0 ? (
              <p className={styles.activityEmpty}>
                Aucune action enregistrée pendant cette session. Les validations
                et les reprises de vérification apparaîtront ici.
              </p>
            ) : (
              <ol className={styles.activityList}>
                {documentActivities.map((activity, index) => (
                  <li className={styles.activityItem} key={activity.id}>
                    <span className={styles.activityMarker} aria-hidden="true">
                      {index === 0 ? "●" : "·"}
                    </span>

                    <div className={styles.activityContent}>
                      <strong>{activity.action}</strong>
                      <span>{activity.actor}</span>
                    </div>

                    <time className={styles.activityTime}>{activity.time}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <p className={styles.sessionNote}>
            Les modifications sont conservées pendant votre navigation.
            Actualiser le navigateur réinitialise la démonstration.
          </p>
        </section>
      </main>
    </div>
  );
}
