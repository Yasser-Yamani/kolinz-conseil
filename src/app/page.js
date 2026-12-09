"use client";
import styles from "./page.module.css";
import Link from "next/link";
import { useDemo } from "@/components/DemoProvider";
import ReceivedDocuments from "@/components/ReceivedDocuments";
import Image from "next/image";
import { useState } from "react";

function Icon({ name, ...props }) {
  const paths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    file: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
    folder: (
      <path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  };

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

export default function Home() {
  const { documents } = useDemo();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("");

  function normalize(value) {
    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  const searchTerms = normalize(search).split(/\s+/).filter(Boolean);

  const filteredDocuments = documents.filter((document) => {
    const searchableText = normalize(
      [
        document.reference,
        document.company,
        document.supplier,
        document.invoiceReference,
        document.document,
      ]
        .filter(Boolean)
        .join(" "),
    );

    const matchesSearch = searchTerms.every((term) =>
      searchableText.includes(term),
    );

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "pending" && !document.approved) ||
      (statusFilter === "approved" && document.approved);

    const matchesClient = !clientFilter || document.company === clientFilter;

    return matchesSearch && matchesStatus && matchesClient;
  });

  const hasFilters =
    search.trim() !== "" || statusFilter !== "all" || clientFilter !== "";

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
    setClientFilter("");
  }

  function openClient(name) {
    setSearch("");
    setStatusFilter("all");
    setClientFilter(name);

    const heading = window.document.getElementById("documents-heading");

    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }

  const pendingCount = documents.filter(
    (document) => !document.approved,
  ).length;

  const approvedCount = documents.filter(
    (document) => document.approved,
  ).length;

  const formatCount = (value) => String(value).padStart(2, "0");

  const clients = [
    { name: "Atlas Bureau", initials: "AB" },
    { name: "Noria Services", initials: "NS" },
  ].map((client) => {
    const clientDocuments = documents.filter(
      (document) => document.company === client.name,
    );

    const pending = clientDocuments.filter(
      (document) => !document.approved,
    ).length;

    return {
      ...client,
      count: `${clientDocuments.length} document${
        clientDocuments.length > 1 ? "s" : ""
      }`,
      detail:
        pending === 0
          ? "Toutes les pièces sont validées"
          : `${pending} pièce${pending > 1 ? "s" : ""} à vérifier`,
    };
  });

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <a
          href="#overview"
          className={styles.officialBrand}
          aria-label="Kolinz Conseil, accueil"
        >
          <Image
            src="/images/kolinz-logo.png"
            alt="Kolinz Conseil"
            width={300}
            height={110}
            priority
            className={styles.officialLogo}
          />
        </a>

        <div className={styles.workspaceLabel}>
          <span className={styles.workspaceDot} />
          Espace cabinet
        </div>

        <nav className={styles.navigation} aria-label="Navigation principale">
          <span className={styles.navCaption}>ESPACE DE TRAVAIL</span>

          <a href="#overview" className={styles.navLink}>
            <Icon name="grid" />
            <span>Vue d’ensemble</span>
          </a>

          <a href="#documents" className={styles.navLink}>
            <Icon name="file" />
            <span>Documents</span>
            <span className={styles.navCount}>3</span>
          </a>

          <a href="#clients" className={styles.navLink}>
            <Icon name="folder" />
            <span>Dossiers clients</span>
          </a>
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.demoLabel}>
            <span />
            MODE DÉMONSTRATION
          </div>
          <p>Données fictives. Aucune connexion à Sage.</p>

          <div className={styles.profile}>
            <span className={styles.avatar}>KC</span>
            <div>
              <strong>Équipe Kolinz</strong>
              <small>Espace de présentation</small>
            </div>
          </div>
        </div>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            Cabinet <span>/</span> <strong>Vue d’ensemble</strong>
          </div>
          <span className={styles.prototypeBadge}>Prototype interactif</span>
        </header>

        <main id="main-content" tabIndex={-1} className={styles.main}>
          <section id="overview" className={styles.intro}>
            <div>
              <p className={styles.eyebrow}>LE SUIVI DU CABINET</p>
              <h1>Chaque pièce, à sa place.</h1>
              <p className={styles.introText}>
                Retrouvez les documents à vérifier et l’avancement des dossiers.
              </p>
            </div>

            <Link href="/documents/importer" className={styles.primaryButton}>
              <span>Ajouter un document</span>
              <span className={styles.buttonArrow}>
                <Icon name="arrow" />
              </span>
            </Link>
          </section>

          <section
            className={styles.metrics}
            aria-label="Synthèse de démonstration"
          >
            <article className={styles.metric}>
              <div className={styles.metricLabel}>
                Documents reçus
                <Icon name="file" />
              </div>
              <strong className={styles.metricValue}>
                {formatCount(documents.length)}
              </strong>
              <p>Dans cet espace de démonstration</p>
              <span className={styles.metricLine} />
            </article>

            <article className={`${styles.metric} ${styles.warningMetric}`}>
              <div className={styles.metricLabel}>
                À vérifier
                <Icon name="clock" />
              </div>
              <strong className={styles.metricValue}>
                {formatCount(pendingCount)}
              </strong>
              <p>En attente d’une revue comptable</p>
              <span className={styles.metricLine} />
            </article>

            <article className={`${styles.metric} ${styles.successMetric}`}>
              <div className={styles.metricLabel}>
                Prêtes pour Sage
                <Icon name="check" />
              </div>
              <strong className={styles.metricValue}>
                {formatCount(approvedCount)}
              </strong>
              <p>Validation simulée · aucun transfert</p>
              <span className={styles.metricLine} />
            </article>
          </section>

          <section id="documents" className={styles.documents}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.eyebrow}>RÉCEPTION & CONTRÔLE</p>
                <h2 id="documents-heading" tabIndex={-1}>
                  {clientFilter
                    ? `Pièces · ${clientFilter}`
                    : "Les dernières pièces"}
                </h2>
              </div>
              <span
                className={styles.countBadge}
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {filteredDocuments.length} document
                {filteredDocuments.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className={styles.queueTools}>
              <label className={styles.queueSearch}>
                <span className="visually-hidden">
                  Rechercher un document, un client ou un fournisseur
                </span>

                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </svg>

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Référence, client, fournisseur…"
                />
              </label>

              <div
                className={styles.statusFilters}
                role="group"
                aria-label="Filtrer les documents par statut"
              >
                {[
                  { value: "all", label: "Toutes" },
                  { value: "pending", label: "À vérifier" },
                  { value: "approved", label: "Validées" },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={statusFilter === filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={styles.filterButton}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              {hasFilters && (
                <button
                  type="button"
                  className={styles.clearFilters}
                  onClick={resetFilters}
                >
                  Réinitialiser
                </button>
              )}
            </div>

            <div
              className={styles.tableScroll}
              tabIndex={0}
              role="region"
              aria-label="Documents reçus, tableau défilant"
            >
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Document / client</th>
                    <th scope="col">Réception</th>
                    <th scope="col" className={styles.amountCell}>
                      Montant TTC · MAD
                    </th>
                    <th scope="col">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((document) => (
                    <tr key={document.reference}>
                      <td>
                        <div className={styles.documentIdentity}>
                          <span className={styles.documentIcon}>
                            <Icon name="file" />
                          </span>
                          <div>
                            <strong>
                              <Link
                                href={`/documents/${document.slug}`}
                                className={styles.documentLink}
                              >
                                {document.reference}
                                <span className="visually-hidden">
                                  {" "}
                                  — Ouvrir la vérification
                                </span>
                              </Link>
                            </strong>
                            <small>
                              {document.company} · {document.document}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td className={styles.dateCell}>{document.date}</td>
                      <td className={styles.amountCell}>{document.amount}</td>
                      <td>
                        <span
                          className={`${styles.status} ${styles[document.tone]}`}
                        >
                          <span />
                          {document.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredDocuments.length === 0 && (
                    <tr>
                      <td colSpan={4} className={styles.emptyResults}>
                        <strong>Aucun document trouvé.</strong>
                        <p>
                          Essayez une autre recherche ou réinitialisez les
                          filtres.
                        </p>

                        <button
                          type="button"
                          className={styles.emptyReset}
                          onClick={resetFilters}
                        >
                          Afficher toutes les pièces
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              <span className={styles.footerDot} />
              Les montants et les entreprises présentés sont fictifs.
            </div>
          </section>

          <ReceivedDocuments />

          <section id="clients" className={styles.clientsSection}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.eyebrow}>PORTEFEUILLE</p>
                <h2>Dossiers clients</h2>
              </div>
              <span className={styles.countBadge}>2 dossiers</span>
            </div>

            <div className={styles.clientGrid}>
              {clients.map((client) => (
                <button
                  type="button"
                  className={styles.clientCard}
                  key={client.name}
                  onClick={() => openClient(client.name)}
                  aria-label={`Voir les documents de ${client.name}`}
                >
                  <span className={styles.clientAvatar}>{client.initials}</span>

                  <span className={styles.clientInfo}>
                    <strong className={styles.clientName}>{client.name}</strong>

                    <span className={styles.clientMeta}>
                      {client.count}
                      <span aria-hidden="true"> · </span>
                      {client.detail}
                    </span>
                  </span>

                  <span className={styles.clientArrow} aria-hidden="true">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          </section>

          <footer className={styles.pageFooter}>
            <span>Kolinz Conseil</span>
            <span>Espace de démonstration · Décembre 2026</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
