const samples = [
  {
    reference: "FAC-2026-084",
    company: "Atlas Bureau",
    initials: "AB",
    date: "04 déc. 2026",
    approved: false,

    source: {
      supplier: "Fournitures Horizon",
      supplierInitials: "FH",
      invoiceReference: "FH-2026-418",
      invoiceDate: "2026-12-02",
      subtotal: 10400,
      tax: 2080,
      total: 12480,
      taxLabel: "TVA — exemple à 20 %",
      lines: [
        {
          description: "Sièges de bureau",
          quantity: 4,
          total: 7200,
        },
        {
          description: "Caissons de rangement",
          quantity: 2,
          total: 3200,
        },
      ],
    },
  },
  {
    reference: "FAC-2026-083",
    company: "Noria Services",
    initials: "NS",
    date: "04 déc. 2026",
    approved: false,

    source: {
      supplier: "Bureau Signal",
      supplierInitials: "BS",
      invoiceReference: "BS-2026-207",
      invoiceDate: "2026-12-03",
      subtotal: 5600,
      tax: 1120,
      total: 6720,
      taxLabel: "TVA — exemple à 20 %",
      lines: [
        {
          description: "Impression de brochures",
          quantity: 400,
          total: 3600,
        },
        {
          description: "Préparation des fichiers",
          quantity: 1,
          total: 2000,
        },
      ],
    },
  },
  {
    reference: "FAC-2026-082",
    company: "Atlas Bureau",
    initials: "AB",
    date: "03 déc. 2026",
    approved: true,

    source: {
      supplier: "Atelier Papier",
      supplierInitials: "AP",
      invoiceReference: "AP-2026-156",
      invoiceDate: "2026-12-01",
      subtotal: 2625,
      tax: 525,
      total: 3150,
      taxLabel: "TVA — exemple à 20 %",
      lines: [
        {
          description: "Ramettes de papier",
          quantity: 25,
          total: 1875,
        },
        {
          description: "Boîtes d’archives",
          quantity: 10,
          total: 750,
        },
      ],
    },
  },
];

export function formatAmount(value) {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatInvoiceDate(value) {
  if (!value) return "—";

  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export const initialDocuments = samples.map((sample) => ({
  ...sample,
  slug: sample.reference.toLowerCase(),
  document: "Facture fournisseur",

  // Editable information, initially copied from the sample document.
  supplier: sample.source.supplier,
  invoiceReference: sample.source.invoiceReference,
  invoiceDate: sample.source.invoiceDate,

  amount: formatAmount(sample.source.total),
  status: sample.approved ? "Prête pour Sage" : "À vérifier",
  tone: sample.approved ? "success" : "warning",
}));
