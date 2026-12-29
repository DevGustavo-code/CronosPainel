-- Atualiza um banco criado pela versão anterior. Pode ser executado mais de uma vez.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS answer1 varchar(255) DEFAULT NULL AFTER role,
  ADD COLUMN IF NOT EXISTS answer2 varchar(255) DEFAULT NULL AFTER answer1,
  ADD COLUMN IF NOT EXISTS answer3 varchar(255) DEFAULT NULL AFTER answer2;

CREATE TABLE IF NOT EXISTS tentativas (
  chave char(64) NOT NULL PRIMARY KEY,
  total int(11) NOT NULL,
  inicio datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
