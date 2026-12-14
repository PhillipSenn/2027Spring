-- cruise.dbo.ship
-- Reconstructed from the live table (created 2026-12-11).

USE cruise;
GO

CREATE TABLE dbo.ship (
	shipid INT IDENTITY(1, 1) NOT NULL,
	slug VARCHAR(200) NULL,
	imo CHAR(7) NULL,
	mmsi CHAR(9) NULL,
	shipname NVARCHAR(100) NULL,
	lat DECIMAL(9, 6) NULL,
	lng DECIMAL(10, 6) NULL,
	photo VARCHAR(500) NULL,
	CONSTRAINT PK_ship PRIMARY KEY CLUSTERED (shipid),
	CONSTRAINT UQ_ship_slug UNIQUE NONCLUSTERED (slug)
);
GO
