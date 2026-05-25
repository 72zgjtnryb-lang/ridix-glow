-- ============================================
-- RIDIX ÉLIXIR - Schéma Base de Données
-- ============================================

CREATE DATABASE IF NOT EXISTS ridix_elixir CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ridix_elixir;

-- Table des affiliés
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    whatsapp VARCHAR(20) NOT NULL UNIQUE,
    methode_paiement ENUM('Amanata', 'MyNita') NOT NULL,
    numero_paiement VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    code_affilie VARCHAR(20) NOT NULL UNIQUE,
    lien_affilie VARCHAR(255),
    total_ventes INT DEFAULT 0,
    gains_totaux DECIMAL(10,2) DEFAULT 0.00,
    solde_disponible DECIMAL(10,2) DEFAULT 0.00,
    statut ENUM('actif', 'suspendu') DEFAULT 'actif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table des ventes
CREATE TABLE sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom_client VARCHAR(200) NOT NULL,
    produit VARCHAR(200) NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    code_affilie VARCHAR(20) NOT NULL,
    user_id INT,
    statut ENUM('en_attente', 'valide', 'refuse') DEFAULT 'en_attente',
    commission DECIMAL(10,2) DEFAULT 500.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Table des commissions
CREATE TABLE commissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    sale_id INT NOT NULL,
    montant DECIMAL(10,2) DEFAULT 500.00,
    statut ENUM('en_attente', 'paye', 'annule') DEFAULT 'en_attente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
);

-- Table des admins
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin par défaut (password: Admin@Ridix2024)
-- Le hash sera généré au premier démarrage du backend
INSERT INTO admins (username, email, password_hash, role) VALUES
('admin', 'admin@ridixelixir.com', '$2b$12$placeholder_will_be_replaced', 'super_admin');

-- Index pour performances
CREATE INDEX idx_users_whatsapp ON users(whatsapp);
CREATE INDEX idx_users_code ON users(code_affilie);
CREATE INDEX idx_sales_code ON sales(code_affilie);
CREATE INDEX idx_sales_statut ON sales(statut);
CREATE INDEX idx_commissions_user ON commissions(user_id);
