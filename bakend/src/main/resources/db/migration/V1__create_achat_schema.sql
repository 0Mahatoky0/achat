-- ============================================================================
-- MODULE ACHAT - SCHÉMA POSTGRESQL COMPLET (SANS TYPE ENUM)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLE DE RÉFÉRENCE DES STATUTS (SANS ENUM)
-- ----------------------------------------------------------------------------

CREATE TABLE statuts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entite_type VARCHAR(30) NOT NULL CHECK (entite_type IN (
        'DEMANDE_ACHAT',
        'BON_COMMANDE',
        'BON_RECEPTION',
        'FACTURE',
        'RECLAMATION'
    )),
    code VARCHAR(40) NOT NULL,
    libelle VARCHAR(120) NOT NULL,
    ordre SMALLINT NOT NULL DEFAULT 0 CHECK (ordre >= 0),
    est_final BOOLEAN NOT NULL DEFAULT FALSE,
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (id, entite_type),
    UNIQUE (entite_type, code),
    UNIQUE (entite_type, ordre)
);

-- ----------------------------------------------------------------------------
-- 2. RÉFÉRENTIELS : RÔLES, UTILISATEURS, CENTRES DE COÛT, ARTICLES, FOURNISSEURS
-- ----------------------------------------------------------------------------

CREATE TABLE roles (
    code VARCHAR(20) PRIMARY KEY, -- 'DEM', 'SUP', 'ACH', 'FIN', 'DG', 'REC'
    libelle VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE utilisateurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom_complet VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    role_code VARCHAR(20) NOT NULL REFERENCES roles(code),
    superieur_id UUID REFERENCES utilisateurs(id),
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE centres_cout (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) NOT NULL UNIQUE,
    libelle VARCHAR(120) NOT NULL,
    actif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(50) NOT NULL UNIQUE,
    designation VARCHAR(200) NOT NULL,
    unite VARCHAR(30) NOT NULL DEFAULT 'unité',
    est_matiere_premiere BOOLEAN NOT NULL DEFAULT FALSE,
    stock_actuel NUMERIC(14, 3) NOT NULL DEFAULT 0 CHECK (stock_actuel >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE fournisseurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(160) NOT NULL,
    email VARCHAR(160),
    telephone VARCHAR(50),
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. DEMANDES D'ACHAT (DA) & HISTORIQUE D'APPROBATION / REJET
-- ----------------------------------------------------------------------------

CREATE TABLE demandes_achat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(30) NOT NULL UNIQUE, -- ex: DA-0142
    demandeur_id UUID NOT NULL REFERENCES utilisateurs(id),
    centre_cout_id UUID NOT NULL REFERENCES centres_cout(id),
    objet VARCHAR(200) NOT NULL,
    justification TEXT NOT NULL CHECK (length(trim(justification)) > 0),
    date_souhaitee DATE NOT NULL,
    montant_estime NUMERIC(14, 2) NOT NULL CHECK (montant_estime >= 0),
    entite_type VARCHAR(30) NOT NULL DEFAULT 'DEMANDE_ACHAT' CHECK (entite_type = 'DEMANDE_ACHAT'),
    statut_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (statut_id, entite_type) REFERENCES statuts(id, entite_type)
);

CREATE TABLE lignes_demande_achat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_achat_id UUID NOT NULL REFERENCES demandes_achat(id) ON DELETE CASCADE,
    article_id UUID REFERENCES articles(id),
    libelle_article VARCHAR(200) NOT NULL CHECK (length(trim(libelle_article)) > 0),
    quantite NUMERIC(14, 3) NOT NULL CHECK (quantite > 0),
    prix_unitaire_estime NUMERIC(14, 2) CHECK (prix_unitaire_estime >= 0)
);

CREATE TABLE decisions_demande_achat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_achat_id UUID NOT NULL REFERENCES demandes_achat(id) ON DELETE CASCADE,
    acteur_id UUID NOT NULL REFERENCES utilisateurs(id),
    decision VARCHAR(20) NOT NULL CHECK (decision IN (
        'SOUMISE',
        'APPROUVEE',
        'REJETEE',
        'RESOUMISE',
        'DISTRIBUEE_STOCK'
    )),
    motif TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_motif_rejet CHECK (
        decision <> 'REJETEE' OR (motif IS NOT NULL AND length(trim(motif)) > 0)
    )
);

-- ----------------------------------------------------------------------------
-- 4. PRO-FORMA, SUGGESTIONS MOTIVÉES & DÉCISION FINALE (SEUIL 100 000 Ar)
-- ----------------------------------------------------------------------------

CREATE TABLE proformas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_achat_id UUID NOT NULL REFERENCES demandes_achat(id) ON DELETE CASCADE,
    fournisseur_id UUID NOT NULL REFERENCES fournisseurs(id),
    reference_proforma VARCHAR(80),
    prix_total NUMERIC(14, 2) NOT NULL CHECK (prix_total >= 0),
    delai_livraison_jours INT NOT NULL CHECK (delai_livraison_jours >= 0),
    delai_paiement_jours INT NOT NULL CHECK (delai_paiement_jours >= 0),
    commentaire TEXT,
    saisi_par UUID NOT NULL REFERENCES utilisateurs(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (demande_achat_id, fournisseur_id)
);

CREATE TABLE suggestions_offre (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_achat_id UUID NOT NULL REFERENCES demandes_achat(id) ON DELETE CASCADE,
    proforma_id UUID NOT NULL REFERENCES proformas(id) ON DELETE CASCADE,
    auteur_id UUID NOT NULL REFERENCES utilisateurs(id),
    role_auteur VARCHAR(20) NOT NULL CHECK (role_auteur IN ('ACH', 'FIN', 'DEM')),
    raison TEXT NOT NULL CHECK (length(trim(raison)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (demande_achat_id, role_auteur)
);

CREATE TABLE decisions_offre (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    demande_achat_id UUID NOT NULL UNIQUE REFERENCES demandes_achat(id) ON DELETE CASCADE,
    proforma_choisie_id UUID NOT NULL REFERENCES proformas(id),
    decideur_id UUID NOT NULL REFERENCES utilisateurs(id),
    role_decideur VARCHAR(20) NOT NULL CHECK (role_decideur IN ('FIN', 'DG')),
    seuil_applique NUMERIC(14, 2) NOT NULL DEFAULT 100000.00 CHECK (seuil_applique >= 0),
    critere_aide_dg VARCHAR(20) CHECK (critere_aide_dg IN ('PRIX', 'DELAI_LIVRAISON', 'DELAI_PAIEMENT')),
    motif_choix TEXT NOT NULL CHECK (length(trim(motif_choix)) > 0),
    validee_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. BONS DE COMMANDE (BC), RÉCEPTIONS (BR), BONS DE RETOUR & STOCK
-- ----------------------------------------------------------------------------

CREATE TABLE bons_commande (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(30) NOT NULL UNIQUE, -- ex: BC-0087
    demande_achat_id UUID REFERENCES demandes_achat(id),
    decision_offre_id UUID REFERENCES decisions_offre(id),
    fournisseur_id UUID NOT NULL REFERENCES fournisseurs(id),
    valide_par UUID NOT NULL REFERENCES utilisateurs(id),
    montant_total NUMERIC(14, 2) NOT NULL CHECK (montant_total >= 0),
    entite_type VARCHAR(30) NOT NULL DEFAULT 'BON_COMMANDE' CHECK (entite_type = 'BON_COMMANDE'),
    statut_id UUID NOT NULL,
    engage_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (statut_id, entite_type) REFERENCES statuts(id, entite_type)
);

CREATE TABLE lignes_bon_commande (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bon_commande_id UUID NOT NULL REFERENCES bons_commande(id) ON DELETE CASCADE,
    article_id UUID REFERENCES articles(id),
    designation VARCHAR(200) NOT NULL CHECK (length(trim(designation)) > 0),
    quantite_commandee NUMERIC(14, 3) NOT NULL CHECK (quantite_commandee > 0),
    quantite_recue NUMERIC(14, 3) NOT NULL DEFAULT 0 CHECK (quantite_recue >= 0),
    prix_unitaire_ht NUMERIC(14, 2) NOT NULL CHECK (prix_unitaire_ht >= 0)
);

CREATE TABLE bons_reception (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(30) NOT NULL UNIQUE, -- ex: BR-0054
    bon_commande_id UUID NOT NULL REFERENCES bons_commande(id),
    reference_bl_fournisseur VARCHAR(80),
    receptionne_par UUID NOT NULL REFERENCES utilisateurs(id),
    entite_type VARCHAR(30) NOT NULL DEFAULT 'BON_RECEPTION' CHECK (entite_type = 'BON_RECEPTION'),
    statut_id UUID NOT NULL,
    validee_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    FOREIGN KEY (statut_id, entite_type) REFERENCES statuts(id, entite_type)
);

CREATE TABLE lignes_bon_reception (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bon_reception_id UUID NOT NULL REFERENCES bons_reception(id) ON DELETE CASCADE,
    ligne_bc_id UUID NOT NULL REFERENCES lignes_bon_commande(id),
    quantite_recue_bl NUMERIC(14, 3) NOT NULL CHECK (quantite_recue_bl >= 0),
    quantite_defectueuse NUMERIC(14, 3) NOT NULL DEFAULT 0 CHECK (quantite_defectueuse >= 0),
    quantite_excedent NUMERIC(14, 3) NOT NULL DEFAULT 0 CHECK (quantite_excedent >= 0),
    CONSTRAINT chk_defectueux_borne CHECK (quantite_defectueuse <= quantite_recue_bl)
);

CREATE TABLE bons_retour (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(30) NOT NULL UNIQUE, -- ex: BRT-0031
    bon_reception_id UUID NOT NULL REFERENCES bons_reception(id),
    ligne_bc_id UUID NOT NULL REFERENCES lignes_bon_commande(id),
    motif VARCHAR(30) NOT NULL CHECK (motif IN ('DEFECTUEUX', 'EXCEDENT')),
    quantite_retournee NUMERIC(14, 3) NOT NULL CHECK (quantite_retournee > 0),
    etabli_par UUID NOT NULL REFERENCES utilisateurs(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mouvements_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    article_id UUID NOT NULL REFERENCES articles(id),
    type_mouvement VARCHAR(25) NOT NULL CHECK (type_mouvement IN (
        'ENTREE_RECEPTION',
        'SORTIE_DISTRIBUTION',
        'SORTIE_RETOUR'
    )),
    quantite NUMERIC(14, 3) NOT NULL CHECK (quantite > 0),
    document_type VARCHAR(30) NOT NULL, -- 'BON_RECEPTION', 'DEMANDE_ACHAT', 'BON_RETOUR'
    document_id UUID NOT NULL,
    ligne_reference_id UUID,
    created_by UUID NOT NULL REFERENCES utilisateurs(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (type_mouvement, ligne_reference_id)
);

-- ----------------------------------------------------------------------------
-- 6. FACTURES FOURNISSEURS, PAIEMENTS, RÉCLAMATIONS & AUDIT
-- ----------------------------------------------------------------------------

CREATE TABLE factures_fournisseurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_interne VARCHAR(30) NOT NULL UNIQUE, -- ex: FA-0311
    numero_fournisseur VARCHAR(80) NOT NULL,
    bon_commande_id UUID NOT NULL REFERENCES bons_commande(id),
    date_facture DATE NOT NULL,
    date_echeance DATE NOT NULL CHECK (date_echeance >= date_facture),
    taux_tva NUMERIC(5, 2) NOT NULL DEFAULT 20.00 CHECK (taux_tva >= 0),
    entite_type VARCHAR(30) NOT NULL DEFAULT 'FACTURE' CHECK (entite_type = 'FACTURE'),
    statut_id UUID NOT NULL,
    saisie_par UUID NOT NULL REFERENCES utilisateurs(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (bon_commande_id, numero_fournisseur),
    FOREIGN KEY (statut_id, entite_type) REFERENCES statuts(id, entite_type)
);

CREATE TABLE lignes_facture_fournisseur (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facture_id UUID NOT NULL REFERENCES factures_fournisseurs(id) ON DELETE CASCADE,
    ligne_bc_id UUID NOT NULL REFERENCES lignes_bon_commande(id),
    quantite_facturee NUMERIC(14, 3) NOT NULL CHECK (quantite_facturee > 0),
    prix_unitaire_ht NUMERIC(14, 2) NOT NULL CHECK (prix_unitaire_ht >= 0)
);

CREATE TABLE paiements_fournisseurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facture_id UUID NOT NULL UNIQUE REFERENCES factures_fournisseurs(id),
    montant_paye NUMERIC(14, 2) NOT NULL CHECK (montant_paye > 0),
    mode_paiement VARCHAR(40) NOT NULL,
    paye_par UUID NOT NULL REFERENCES utilisateurs(id),
    paye_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reclamations_fournisseurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero VARCHAR(30) NOT NULL UNIQUE, -- ex: RC-0012
    bon_commande_id UUID NOT NULL REFERENCES bons_commande(id),
    bon_reception_id UUID REFERENCES bons_reception(id),
    type_reclamation VARCHAR(30) NOT NULL CHECK (type_reclamation IN (
        'DETERIORATION',
        'MAUVAISE_QUALITE',
        'AUTRE'
    )),
    description TEXT NOT NULL CHECK (length(trim(description)) > 0),
    entite_type VARCHAR(30) NOT NULL DEFAULT 'RECLAMATION' CHECK (entite_type = 'RECLAMATION'),
    statut_id UUID NOT NULL,
    cree_par UUID NOT NULL REFERENCES utilisateurs(id),
    traitee_par UUID REFERENCES utilisateurs(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    traitee_at TIMESTAMPTZ,
    FOREIGN KEY (statut_id, entite_type) REFERENCES statuts(id, entite_type)
);

CREATE TABLE journal_audit (
    id BIGSERIAL PRIMARY KEY,
    acteur_id UUID REFERENCES utilisateurs(id),
    role_code VARCHAR(20),
    action VARCHAR(80) NOT NULL,
    entite_type VARCHAR(40) NOT NULL,
    entite_id UUID NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. INDEX UTILES POUR LES REQUÊTES MÉTIER
-- ----------------------------------------------------------------------------

CREATE INDEX idx_da_demandeur ON demandes_achat(demandeur_id);
CREATE INDEX idx_da_statut ON demandes_achat(statut_id);
CREATE INDEX idx_proformas_da ON proformas(demande_achat_id);
CREATE INDEX idx_bc_fournisseur ON bons_commande(fournisseur_id);
CREATE INDEX idx_bc_statut ON bons_commande(statut_id);
CREATE INDEX idx_lbc_bc ON lignes_bon_commande(bon_commande_id);
CREATE INDEX idx_br_bc ON bons_reception(bon_commande_id);
CREATE INDEX idx_mvt_article ON mouvements_stock(article_id);
CREATE INDEX idx_factures_bc ON factures_fournisseurs(bon_commande_id);
CREATE INDEX idx_reclamations_bc ON reclamations_fournisseurs(bon_commande_id);
CREATE INDEX idx_audit_entite ON journal_audit(entite_type, entite_id);

-- ----------------------------------------------------------------------------
-- 8. VUES DE CONTRÔLE (RAL & RAPPROCHEMENT FACTURE / RÉCEPTION)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW v_ral_lignes_bc AS
SELECT
    lbc.id AS ligne_bc_id,
    bc.id AS bon_commande_id,
    bc.numero AS numero_bc,
    lbc.designation,
    lbc.quantite_commandee,
    lbc.quantite_recue,
    GREATEST(lbc.quantite_commandee - lbc.quantite_recue, 0) AS reste_a_livrer
FROM lignes_bon_commande lbc
JOIN bons_commande bc ON bc.id = lbc.bon_commande_id;

CREATE OR REPLACE VIEW v_controle_factures AS
SELECT
    ff.id AS facture_id,
    ff.numero_interne,
    ff.numero_fournisseur,
    bc.numero AS numero_bc,
    lbc.designation,
    lff.quantite_facturee,
    lbc.quantite_recue,
    (lff.quantite_facturee > lbc.quantite_recue) AS ligne_bloquee,
    GREATEST(lff.quantite_facturee - lbc.quantite_recue, 0) AS ecart_quantite
FROM factures_fournisseurs ff
JOIN bons_commande bc ON bc.id = ff.bon_commande_id
JOIN lignes_facture_fournisseur lff ON lff.facture_id = ff.id
JOIN lignes_bon_commande lbc ON lbc.id = lff.ligne_bc_id;

-- ----------------------------------------------------------------------------
-- 9. DONNÉES INITIALES : RÔLES & STATUTS
-- ----------------------------------------------------------------------------

INSERT INTO roles (code, libelle) VALUES
    ('DEM', 'Demandeur'),
    ('SUP', 'Supérieur hiérarchique'),
    ('ACH', 'Service Achat'),
    ('FIN', 'Finance'),
    ('DG',  'Direction Générale'),
    ('REC', 'Réceptionnaire')
ON CONFLICT (code) DO NOTHING;

INSERT INTO statuts (entite_type, code, libelle, ordre, est_final, actif) VALUES
    -- Demandes d'achat (DA)
    ('DEMANDE_ACHAT', 'EN_ATTENTE_VALIDATION', 'En attente de validation', 1, FALSE, TRUE),
    ('DEMANDE_ACHAT', 'REJETEE',               'Rejetée',                    2, FALSE, TRUE),
    ('DEMANDE_ACHAT', 'VERIFICATION_STOCK',    'Vérification du stock',      3, FALSE, TRUE),
    ('DEMANDE_ACHAT', 'CONSULTATION_PROFORMA', 'Pro-forma à saisir',         4, FALSE, TRUE),
    ('DEMANDE_ACHAT', 'CHOIX_EN_COURS',        'Choix en cours',             5, FALSE, TRUE),
    ('DEMANDE_ACHAT', 'BC_LANCE',              'BC lancé',                   6, TRUE,  TRUE),
    ('DEMANDE_ACHAT', 'DISTRIBUEE_STOCK',      'Distribué depuis le stock',  7, TRUE,  TRUE),

    -- Bons de commande (BC)
    ('BON_COMMANDE', 'EN_ATTENTE_LIVRAISON', 'En attente de livraison', 1, FALSE, TRUE),
    ('BON_COMMANDE', 'LIVRAISON_PARTIELLE',    'Livraison partielle',      2, FALSE, TRUE),
    ('BON_COMMANDE', 'RECEPTIONNEE',           'Réceptionnée',             3, TRUE,  TRUE),

    -- Bons de réception (BR)
    ('BON_RECEPTION', 'BROUILLON', 'Brouillon', 1, FALSE, TRUE),
    ('BON_RECEPTION', 'VALIDEE',   'Validée',   2, TRUE,  TRUE),

    -- Factures fournisseurs
    ('FACTURE', 'BLOQUEE',         'Bloquée',          1, FALSE, TRUE),
    ('FACTURE', 'VALIDEE_A_PAYER', 'Validée, à payer', 2, FALSE, TRUE),
    ('FACTURE', 'PAYEE',           'Payée',            3, TRUE,  TRUE),

    -- Réclamations fournisseurs
    ('RECLAMATION', 'ENVOYEE', 'Envoyée', 1, FALSE, TRUE),
    ('RECLAMATION', 'TRAITEE', 'Traitée', 2, TRUE,  TRUE)
ON CONFLICT (entite_type, code) DO NOTHING;