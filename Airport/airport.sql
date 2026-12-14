-- airport.dbo.country / airport.dbo.region / airport.dbo.airport
-- OurAirports countries.csv, regions.csv, airports.csv (public domain).
-- Import uses tab-separated copies (*.tsv) because SQL Server BULK INSERT
-- mishandles quoted CSV fields on this instance.

USE airport;
GO

IF OBJECT_ID(N'dbo.airport', N'U') IS NOT NULL DROP TABLE dbo.airport;
IF OBJECT_ID(N'dbo.region', N'U') IS NOT NULL DROP TABLE dbo.region;
IF OBJECT_ID(N'dbo.country', N'U') IS NOT NULL DROP TABLE dbo.country;
IF OBJECT_ID(N'dbo.type', N'U') IS NOT NULL DROP TABLE dbo.type;
IF OBJECT_ID(N'dbo.country_stg', N'U') IS NOT NULL DROP TABLE dbo.country_stg;
IF OBJECT_ID(N'dbo.region_stg', N'U') IS NOT NULL DROP TABLE dbo.region_stg;
IF OBJECT_ID(N'dbo.airport_stg', N'U') IS NOT NULL DROP TABLE dbo.airport_stg;
GO

CREATE TABLE dbo.type (
	typeid INT NOT NULL,
	typename VARCHAR(20) NOT NULL,
	CONSTRAINT PK_type PRIMARY KEY CLUSTERED (typeid),
	CONSTRAINT UQ_type_typename UNIQUE NONCLUSTERED (typename)
);

INSERT INTO dbo.type (typeid, typename) VALUES
	(1, 'large'),
	(2, 'medium');
GO

CREATE TABLE dbo.country (
	countryid INT NOT NULL,
	code CHAR(2) NOT NULL,
	countryname NVARCHAR(100) NOT NULL,
	continent CHAR(2) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL,
	CONSTRAINT PK_country PRIMARY KEY CLUSTERED (countryid),
	CONSTRAINT UQ_country_code UNIQUE NONCLUSTERED (code)
);
GO

CREATE TABLE dbo.region (
	regionid INT NOT NULL,
	code VARCHAR(10) NOT NULL,
	local_code VARCHAR(10) NULL,
	regionname NVARCHAR(100) NOT NULL,
	continent CHAR(2) NULL,
	iso_country CHAR(2) NOT NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL,
	CONSTRAINT PK_region PRIMARY KEY CLUSTERED (regionid),
	CONSTRAINT UQ_region_code UNIQUE NONCLUSTERED (code),
	CONSTRAINT FK_region_country FOREIGN KEY (iso_country) REFERENCES dbo.country (code)
);
GO

CREATE TABLE dbo.airport (
	airportid INT NOT NULL,
	ident VARCHAR(10) NOT NULL,
	airport_type INT NOT NULL,
	airportname NVARCHAR(150) NOT NULL,
	lat DECIMAL(12, 9) NULL,
	lng DECIMAL(12, 9) NULL,
	elevation_ft INT NULL,
	continent CHAR(2) NULL,
	iso_country CHAR(2) NOT NULL,
	iso_region VARCHAR(10) NOT NULL,
	municipality NVARCHAR(100) NULL,
	scheduled_service VARCHAR(3) NULL,
	icao_code VARCHAR(10) NULL,
	iata_code CHAR(3) NULL,
	gps_code VARCHAR(10) NULL,
	local_code VARCHAR(10) NULL,
	home_link VARCHAR(200) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(400) NULL,
	CONSTRAINT PK_airport PRIMARY KEY CLUSTERED (airportid),
	CONSTRAINT UQ_airport_ident UNIQUE NONCLUSTERED (ident),
	CONSTRAINT FK_airport_type FOREIGN KEY (airport_type) REFERENCES dbo.type (typeid),
	CONSTRAINT FK_airport_country FOREIGN KEY (iso_country) REFERENCES dbo.country (code),
	CONSTRAINT FK_airport_region FOREIGN KEY (iso_region) REFERENCES dbo.region (code)
);
GO

CREATE TABLE dbo.country_stg (
	id INT NULL,
	code VARCHAR(2) NULL,
	name NVARCHAR(100) NULL,
	continent VARCHAR(2) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL
);

CREATE TABLE dbo.region_stg (
	id INT NULL,
	code VARCHAR(10) NULL,
	local_code VARCHAR(10) NULL,
	name NVARCHAR(100) NULL,
	continent VARCHAR(2) NULL,
	iso_country VARCHAR(2) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL
);

CREATE TABLE dbo.airport_stg (
	id INT NULL,
	ident VARCHAR(10) NULL,
	airporttype VARCHAR(20) NULL,
	airportname NVARCHAR(150) NULL,
	lat VARCHAR(30) NULL,
	lng VARCHAR(30) NULL,
	elevation_ft VARCHAR(10) NULL,
	continent VARCHAR(2) NULL,
	iso_country VARCHAR(2) NULL,
	iso_region VARCHAR(10) NULL,
	municipality NVARCHAR(100) NULL,
	scheduled_service VARCHAR(3) NULL,
	icao_code VARCHAR(10) NULL,
	iata_code VARCHAR(3) NULL,
	gps_code VARCHAR(10) NULL,
	local_code VARCHAR(10) NULL,
	home_link VARCHAR(200) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(400) NULL
);
GO

BULK INSERT dbo.country_stg
FROM 'c:\inetpub\wwwroot\PhillipSenn\2027Spring\Airport\countries.tsv'
WITH (
	DATAFILETYPE = 'char',
	FIELDTERMINATOR = '\t',
	ROWTERMINATOR = '0x0a',
	CODEPAGE = '65001',
	KEEPNULLS,
	TABLOCK
);

BULK INSERT dbo.region_stg
FROM 'c:\inetpub\wwwroot\PhillipSenn\2027Spring\Airport\regions.tsv'
WITH (
	DATAFILETYPE = 'char',
	FIELDTERMINATOR = '\t',
	ROWTERMINATOR = '0x0a',
	CODEPAGE = '65001',
	KEEPNULLS,
	TABLOCK
);

BULK INSERT dbo.airport_stg
FROM 'c:\inetpub\wwwroot\PhillipSenn\2027Spring\Airport\airports.tsv'
WITH (
	DATAFILETYPE = 'char',
	FIELDTERMINATOR = '\t',
	ROWTERMINATOR = '0x0a',
	CODEPAGE = '65001',
	KEEPNULLS,
	TABLOCK
);
GO

INSERT INTO dbo.country (countryid, code, countryname, continent, wikipedia_link, keywords)
SELECT id, code, name, continent, NULLIF(wikipedia_link, ''), NULLIF(keywords, '')
FROM dbo.country_stg;

INSERT INTO dbo.region (regionid, code, local_code, regionname, continent, iso_country, wikipedia_link, keywords)
SELECT id, code, NULLIF(local_code, ''), name, continent, iso_country, NULLIF(wikipedia_link, ''), NULLIF(keywords, '')
FROM dbo.region_stg;

INSERT INTO dbo.airport (
	airportid, ident, airport_type, airportname, lat, lng, elevation_ft, continent,
	iso_country, iso_region, municipality, scheduled_service, icao_code, iata_code,
	gps_code, local_code, home_link, wikipedia_link, keywords
)
SELECT
	id,
	ident,
	CASE airporttype
		WHEN 'large_airport' THEN 1
		WHEN 'medium_airport' THEN 2
	END,
	airportname,
	TRY_CONVERT(DECIMAL(12, 9), NULLIF(lat, '')),
	TRY_CONVERT(DECIMAL(12, 9), NULLIF(lng, '')),
	TRY_CONVERT(INT, NULLIF(elevation_ft, '')),
	NULLIF(continent, ''),
	iso_country,
	iso_region,
	NULLIF(municipality, ''),
	NULLIF(scheduled_service, ''),
	NULLIF(icao_code, ''),
	NULLIF(iata_code, ''),
	NULLIF(gps_code, ''),
	NULLIF(local_code, ''),
	NULLIF(home_link, ''),
	NULLIF(wikipedia_link, ''),
	NULLIF(keywords, '')
FROM dbo.airport_stg
WHERE airporttype IN ('large_airport', 'medium_airport');
GO

DROP TABLE dbo.airport_stg;
DROP TABLE dbo.region_stg;
DROP TABLE dbo.country_stg;
GO
