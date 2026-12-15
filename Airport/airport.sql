-- airport.dbo.country / airport.dbo.region / airport.dbo.airport
-- OurAirports countries.csv, regions.csv, airports.csv (public domain).
-- Import uses tab-separated copies (*.tsv) because SQL Server BULK INSERT
-- mishandles quoted CSV fields on this instance.

USE airport;
GO

IF OBJECT_ID(N'dbo.airport', N'U') IS NOT NULL DROP TABLE dbo.airport;
IF OBJECT_ID(N'dbo.icao_last2', N'U') IS NOT NULL DROP TABLE dbo.icao_last2;
IF OBJECT_ID(N'dbo.icao_second', N'U') IS NOT NULL DROP TABLE dbo.icao_second;
IF OBJECT_ID(N'dbo.icao_first', N'U') IS NOT NULL DROP TABLE dbo.icao_first;
IF OBJECT_ID(N'dbo.region', N'U') IS NOT NULL DROP TABLE dbo.region;
IF OBJECT_ID(N'dbo.country', N'U') IS NOT NULL DROP TABLE dbo.country;
IF OBJECT_ID(N'dbo.type', N'U') IS NOT NULL DROP TABLE dbo.type;
IF OBJECT_ID(N'dbo.continent', N'U') IS NOT NULL DROP TABLE dbo.continent;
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

-- OurAirports continent codes
CREATE TABLE dbo.continent (
	continentid INT IDENTITY(1, 1) NOT NULL,
	continentcode CHAR(2) NOT NULL,
	continentname VARCHAR(30) NOT NULL,
	CONSTRAINT PK_continent PRIMARY KEY CLUSTERED (continentid),
	CONSTRAINT UQ_continent_code UNIQUE NONCLUSTERED (continentcode),
	CONSTRAINT UQ_continent_name UNIQUE NONCLUSTERED (continentname)
);

INSERT INTO dbo.continent (continentcode, continentname) VALUES
	('AF', 'Africa'),
	('AN', 'Antarctica'),
	('AS', 'Asia'),
	('EU', 'Europe'),
	('NA', 'North America'),
	('OC', 'Oceania'),
	('SA', 'South America');
GO

-- ICAO location indicator parts (Doc 7910 style): ABCD = first + second + last2.
-- For K (contiguous US), C (Canada), and Y (Australia), the 2nd letter is part of the
-- local identifier, not a separate country allocation; those second-letter rows are
-- filled from airport data after load.
CREATE TABLE dbo.icao_first (
	icao_first CHAR(1) NOT NULL,
	first_name VARCHAR(100) NOT NULL,
	CONSTRAINT PK_icao_first PRIMARY KEY CLUSTERED (icao_first)
);

INSERT INTO dbo.icao_first (icao_first, first_name) VALUES
	('A', 'Western South Pacific'),
	('B', 'Greenland, Iceland, and Kosovo'),
	('C', 'Canada'),
	('D', 'Eastern West Africa and Maghreb'),
	('E', 'Northern Europe'),
	('F', 'Central/Southern Africa and Indian Ocean'),
	('G', 'Western West Africa and Maghreb'),
	('H', 'East Africa and Northeast Africa'),
	('K', 'Contiguous United States'),
	('L', 'Southern Europe, Israel, and Palestine'),
	('M', 'Central America, Mexico, western Caribbean'),
	('N', 'South Pacific and New Zealand'),
	('O', 'Gulf States, Iran, Iraq, Pakistan, Jordan'),
	('P', 'North Pacific and Kiribati'),
	('R', 'Japan, South Korea, Philippines, Taiwan'),
	('S', 'South America'),
	('T', 'Eastern and southern Caribbean'),
	('U', 'Former USSR (except Baltics and Moldova)'),
	('V', 'South Asia, mainland SE Asia, Hong Kong, Macau'),
	('W', 'Maritime Southeast Asia'),
	('Y', 'Australia'),
	('Z', 'China, North Korea, and Mongolia');
GO

CREATE TABLE dbo.icao_second (
	icao_first CHAR(1) NOT NULL,
	icao_second CHAR(1) NOT NULL,
	second_name VARCHAR(150) NOT NULL,
	CONSTRAINT PK_icao_second PRIMARY KEY CLUSTERED (icao_first, icao_second),
	CONSTRAINT FK_icao_second_first FOREIGN KEY (icao_first) REFERENCES dbo.icao_first (icao_first)
);

-- National / area prefixes (second letter meaning depends on first letter)
INSERT INTO dbo.icao_second (icao_first, icao_second, second_name) VALUES
	('A', 'G', 'Solomon Islands'),
	('A', 'N', 'Nauru'),
	('A', 'Y', 'Papua New Guinea'),
	('B', 'G', 'Greenland'),
	('B', 'I', 'Iceland'),
	('B', 'K', 'Kosovo'),
	('D', 'A', 'Algeria'),
	('D', 'B', 'Benin'),
	('D', 'F', 'Burkina Faso'),
	('D', 'G', 'Ghana'),
	('D', 'I', 'Côte d''Ivoire'),
	('D', 'N', 'Nigeria'),
	('D', 'R', 'Niger'),
	('D', 'T', 'Tunisia'),
	('D', 'X', 'Togo'),
	('E', 'B', 'Belgium'),
	('E', 'D', 'Germany (civil)'),
	('E', 'E', 'Estonia'),
	('E', 'F', 'Finland'),
	('E', 'G', 'United Kingdom'),
	('E', 'H', 'Netherlands'),
	('E', 'I', 'Ireland'),
	('E', 'K', 'Denmark and Faroe Islands'),
	('E', 'L', 'Luxembourg'),
	('E', 'N', 'Norway'),
	('E', 'P', 'Poland'),
	('E', 'S', 'Sweden'),
	('E', 'T', 'Germany (military)'),
	('E', 'V', 'Latvia'),
	('E', 'Y', 'Lithuania'),
	('F', 'A', 'South Africa'),
	('F', 'B', 'Botswana'),
	('F', 'C', 'Republic of the Congo'),
	('F', 'D', 'Eswatini'),
	('F', 'E', 'Central African Republic'),
	('F', 'G', 'Equatorial Guinea'),
	('F', 'H', 'Saint Helena, Ascension and Tristan da Cunha'),
	('F', 'I', 'Mauritius'),
	('F', 'J', 'British Indian Ocean Territory'),
	('F', 'K', 'Cameroon'),
	('F', 'L', 'Zambia'),
	('F', 'M', 'Comoros, Mayotte, Réunion, Madagascar'),
	('F', 'N', 'Angola'),
	('F', 'O', 'Gabon'),
	('F', 'P', 'São Tomé and Príncipe'),
	('F', 'Q', 'Mozambique'),
	('F', 'S', 'Seychelles'),
	('F', 'T', 'Chad'),
	('F', 'V', 'Zimbabwe'),
	('F', 'W', 'Malawi'),
	('F', 'X', 'Lesotho'),
	('F', 'Y', 'Namibia'),
	('F', 'Z', 'Democratic Republic of the Congo'),
	('G', 'A', 'Mali'),
	('G', 'B', 'The Gambia'),
	('G', 'C', 'Spain (Canary Islands)'),
	('G', 'E', 'Spain (Ceuta and Melilla)'),
	('G', 'F', 'Sierra Leone'),
	('G', 'G', 'Guinea-Bissau'),
	('G', 'L', 'Liberia'),
	('G', 'M', 'Morocco'),
	('G', 'O', 'Senegal'),
	('G', 'Q', 'Mauritania'),
	('G', 'S', 'Western Sahara'),
	('G', 'U', 'Guinea'),
	('G', 'V', 'Cape Verde'),
	('H', 'A', 'Ethiopia'),
	('H', 'B', 'Burundi'),
	('H', 'C', 'Somalia'),
	('H', 'D', 'Djibouti'),
	('H', 'E', 'Egypt'),
	('H', 'H', 'Eritrea'),
	('H', 'J', 'South Sudan'),
	('H', 'K', 'Kenya'),
	('H', 'L', 'Libya'),
	('H', 'R', 'Rwanda'),
	('H', 'S', 'Sudan'),
	('H', 'T', 'Tanzania'),
	('H', 'U', 'Uganda'),
	('L', 'A', 'Albania'),
	('L', 'B', 'Bulgaria'),
	('L', 'C', 'Cyprus'),
	('L', 'D', 'Croatia'),
	('L', 'E', 'Spain'),
	('L', 'F', 'France'),
	('L', 'G', 'Greece'),
	('L', 'H', 'Hungary'),
	('L', 'I', 'Italy'),
	('L', 'J', 'Slovenia'),
	('L', 'K', 'Czech Republic'),
	('L', 'L', 'Israel'),
	('L', 'M', 'Malta'),
	('L', 'N', 'Monaco'),
	('L', 'O', 'Austria'),
	('L', 'P', 'Portugal'),
	('L', 'Q', 'Bosnia and Herzegovina'),
	('L', 'R', 'Romania'),
	('L', 'S', 'Switzerland and Liechtenstein'),
	('L', 'T', 'Turkey'),
	('L', 'U', 'Moldova'),
	('L', 'V', 'Palestine'),
	('L', 'W', 'North Macedonia'),
	('L', 'X', 'Gibraltar'),
	('L', 'Y', 'Serbia and Montenegro'),
	('L', 'Z', 'Slovakia'),
	('M', 'B', 'Turks and Caicos Islands'),
	('M', 'D', 'Dominican Republic'),
	('M', 'G', 'Guatemala'),
	('M', 'H', 'Honduras'),
	('M', 'K', 'Jamaica'),
	('M', 'M', 'Mexico'),
	('M', 'N', 'Nicaragua'),
	('M', 'P', 'Panama'),
	('M', 'R', 'Costa Rica'),
	('M', 'S', 'El Salvador'),
	('M', 'T', 'Haiti'),
	('M', 'U', 'Cuba'),
	('M', 'W', 'Cayman Islands'),
	('M', 'Y', 'Bahamas'),
	('M', 'Z', 'Belize'),
	('N', 'C', 'Cook Islands'),
	('N', 'F', 'Fiji, Tonga'),
	('N', 'G', 'Kiribati (Gilbert Islands), Tuvalu'),
	('N', 'I', 'Niue'),
	('N', 'L', 'Wallis and Futuna'),
	('N', 'S', 'Samoa, American Samoa'),
	('N', 'T', 'French Polynesia'),
	('N', 'V', 'Vanuatu'),
	('N', 'W', 'New Caledonia'),
	('N', 'Z', 'New Zealand'),
	('O', 'A', 'Afghanistan'),
	('O', 'B', 'Bahrain'),
	('O', 'E', 'Saudi Arabia'),
	('O', 'I', 'Iran'),
	('O', 'J', 'Jordan and West Bank'),
	('O', 'K', 'Kuwait'),
	('O', 'L', 'Lebanon'),
	('O', 'M', 'United Arab Emirates'),
	('O', 'O', 'Oman'),
	('O', 'P', 'Pakistan'),
	('O', 'R', 'Iraq'),
	('O', 'S', 'Syria'),
	('O', 'T', 'Qatar'),
	('O', 'Y', 'Yemen'),
	('P', 'A', 'United States (Alaska)'),
	('P', 'B', 'United States (Baker Island)'),
	('P', 'C', 'Kiribati (Phoenix Islands)'),
	('P', 'F', 'United States (Alaska)'),
	('P', 'G', 'United States (Guam, Northern Mariana Islands)'),
	('P', 'H', 'United States (Hawaii)'),
	('P', 'J', 'United States (Johnston Atoll)'),
	('P', 'K', 'Marshall Islands'),
	('P', 'L', 'Kiribati (Line Islands)'),
	('P', 'M', 'United States (Midway Island)'),
	('P', 'O', 'United States (Alaska)'),
	('P', 'P', 'United States (Alaska)'),
	('P', 'T', 'Micronesia, Palau'),
	('P', 'W', 'United States (Wake Island)'),
	('R', 'C', 'Taiwan'),
	('R', 'J', 'Japan (mainland)'),
	('R', 'K', 'South Korea'),
	('R', 'O', 'Japan (Okinawa)'),
	('R', 'P', 'Philippines'),
	('S', 'A', 'Argentina'),
	('S', 'B', 'Brazil'),
	('S', 'C', 'Chile'),
	('S', 'D', 'Brazil'),
	('S', 'E', 'Ecuador'),
	('S', 'F', 'Falkland Islands'),
	('S', 'G', 'Paraguay'),
	('S', 'H', 'Chile'),
	('S', 'I', 'Brazil'),
	('S', 'J', 'Brazil'),
	('S', 'K', 'Colombia'),
	('S', 'L', 'Bolivia'),
	('S', 'M', 'Suriname'),
	('S', 'N', 'Brazil'),
	('S', 'O', 'French Guiana'),
	('S', 'P', 'Peru'),
	('S', 'Q', 'Colombia'),
	('S', 'S', 'Brazil'),
	('S', 'U', 'Uruguay'),
	('S', 'V', 'Venezuela'),
	('S', 'W', 'Brazil'),
	('S', 'Y', 'Guyana'),
	('T', 'A', 'Antigua and Barbuda'),
	('T', 'B', 'Barbados'),
	('T', 'D', 'Dominica'),
	('T', 'F', 'Guadeloupe, Martinique, Saint Barthélemy, Saint Martin'),
	('T', 'G', 'Grenada'),
	('T', 'I', 'United States (U.S. Virgin Islands)'),
	('T', 'J', 'United States (Puerto Rico)'),
	('T', 'K', 'Saint Kitts and Nevis'),
	('T', 'L', 'Saint Lucia'),
	('T', 'N', 'Caribbean Netherlands, Aruba, Curaçao, Sint Maarten'),
	('T', 'Q', 'Anguilla'),
	('T', 'R', 'Montserrat'),
	('T', 'T', 'Trinidad and Tobago'),
	('T', 'U', 'British Virgin Islands'),
	('T', 'V', 'Saint Vincent and the Grenadines'),
	('T', 'X', 'Bermuda'),
	('U', 'A', 'Kazakhstan'),
	('U', 'B', 'Azerbaijan'),
	('U', 'C', 'Kyrgyzstan'),
	('U', 'D', 'Armenia'),
	('U', 'E', 'Russia (Yakutia)'),
	('U', 'G', 'Georgia'),
	('U', 'H', 'Russia (Far East)'),
	('U', 'I', 'Russia (Eastern Siberia)'),
	('U', 'K', 'Ukraine'),
	('U', 'L', 'Russia (Northwest)'),
	('U', 'M', 'Belarus and Russia (Kaliningrad)'),
	('U', 'N', 'Russia (Western Siberia)'),
	('U', 'O', 'Russia (Northern Siberia)'),
	('U', 'R', 'Russia (Southern)'),
	('U', 'S', 'Russia (Urals)'),
	('U', 'T', 'Tajikistan, Turkmenistan'),
	('U', 'U', 'Russia (Central)'),
	('U', 'W', 'Russia (Volga)'),
	('U', 'Z', 'Uzbekistan'),
	('V', 'A', 'India (West)'),
	('V', 'C', 'Sri Lanka'),
	('V', 'D', 'Cambodia'),
	('V', 'E', 'India (East)'),
	('V', 'G', 'Bangladesh'),
	('V', 'H', 'Hong Kong'),
	('V', 'I', 'India (North)'),
	('V', 'L', 'Laos'),
	('V', 'M', 'Macau'),
	('V', 'N', 'Nepal'),
	('V', 'O', 'India (South)'),
	('V', 'Q', 'Bhutan'),
	('V', 'R', 'Maldives'),
	('V', 'T', 'Thailand'),
	('V', 'V', 'Vietnam'),
	('V', 'Y', 'Myanmar'),
	('W', 'A', 'Indonesia'),
	('W', 'B', 'Brunei, East Malaysia'),
	('W', 'I', 'Indonesia'),
	('W', 'M', 'Malaysia (Peninsular)'),
	('W', 'P', 'Timor-Leste'),
	('W', 'R', 'Indonesia'),
	('W', 'S', 'Singapore'),
	('Z', 'B', 'Northern China'),
	('Z', 'G', 'Southern China'),
	('Z', 'H', 'Central China'),
	('Z', 'J', 'Hainan'),
	('Z', 'K', 'North Korea'),
	('Z', 'L', 'Northwestern China'),
	('Z', 'M', 'Mongolia'),
	('Z', 'P', 'Yunnan'),
	('Z', 'S', 'Eastern China'),
	('Z', 'U', 'Southwestern China'),
	('Z', 'W', 'Xinjiang'),
	('Z', 'Y', 'Northeast China');
GO

CREATE TABLE dbo.icao_last2 (
	icao_first CHAR(1) NOT NULL,
	icao_second CHAR(1) NOT NULL,
	icao_last2 CHAR(2) NOT NULL,
	last2_name NVARCHAR(150) NOT NULL,
	CONSTRAINT PK_icao_last2 PRIMARY KEY CLUSTERED (icao_first, icao_second, icao_last2),
	CONSTRAINT FK_icao_last2_second FOREIGN KEY (icao_first, icao_second)
		REFERENCES dbo.icao_second (icao_first, icao_second)
);
GO

CREATE TABLE dbo.country (
	countryid INT NOT NULL,
	code CHAR(2) NOT NULL,
	countryname NVARCHAR(100) NOT NULL,
	country_continent INT NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL,
	CONSTRAINT PK_country PRIMARY KEY CLUSTERED (countryid),
	CONSTRAINT UQ_country_code UNIQUE NONCLUSTERED (code),
	CONSTRAINT FK_country_continent FOREIGN KEY (country_continent) REFERENCES dbo.continent (continentid)
);
GO

CREATE TABLE dbo.region (
	regionid INT NOT NULL,
	code VARCHAR(10) NOT NULL,
	local_code VARCHAR(10) NULL,
	regionname NVARCHAR(100) NOT NULL,
	region_country INT NOT NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(200) NULL,
	CONSTRAINT PK_region PRIMARY KEY CLUSTERED (regionid),
	CONSTRAINT UQ_region_code UNIQUE NONCLUSTERED (code),
	CONSTRAINT FK_region_country FOREIGN KEY (region_country) REFERENCES dbo.country (countryid)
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
	airport_country INT NOT NULL,
	airport_region INT NOT NULL,
	municipality NVARCHAR(100) NULL,
	scheduled_service BIT NULL,
	icao_code VARCHAR(10) NULL,
	iata_code CHAR(3) NULL,
	gps_code VARCHAR(10) NULL,
	local_code VARCHAR(10) NULL,
	home_link VARCHAR(200) NULL,
	wikipedia_link VARCHAR(200) NULL,
	keywords NVARCHAR(400) NULL,
	nav_code AS (COALESCE(NULLIF(icao_code, ''), NULLIF(gps_code, ''))),
	CONSTRAINT PK_airport PRIMARY KEY CLUSTERED (airportid),
	CONSTRAINT UQ_airport_ident UNIQUE NONCLUSTERED (ident),
	CONSTRAINT FK_airport_type FOREIGN KEY (airport_type) REFERENCES dbo.type (typeid),
	CONSTRAINT FK_airport_country FOREIGN KEY (airport_country) REFERENCES dbo.country (countryid),
	CONSTRAINT FK_airport_region FOREIGN KEY (airport_region) REFERENCES dbo.region (regionid)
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

INSERT INTO dbo.country (countryid, code, countryname, country_continent, wikipedia_link, keywords)
SELECT s.id, s.code, s.name, c.continentid, NULLIF(s.wikipedia_link, ''), NULLIF(s.keywords, '')
FROM dbo.country_stg AS s
LEFT JOIN dbo.continent AS c ON c.continentcode = NULLIF(s.continent, '');

INSERT INTO dbo.region (regionid, code, local_code, regionname, region_country, wikipedia_link, keywords)
SELECT s.id, s.code, NULLIF(s.local_code, ''), s.name, cy.countryid, NULLIF(s.wikipedia_link, ''), NULLIF(s.keywords, '')
FROM dbo.region_stg AS s
INNER JOIN dbo.country AS cy ON cy.code = NULLIF(s.iso_country, '');

INSERT INTO dbo.airport (
	airportid, ident, airport_type, airportname, lat, lng, elevation_ft,
	airport_country, airport_region, municipality, scheduled_service, icao_code, iata_code,
	gps_code, local_code, home_link, wikipedia_link, keywords
)
SELECT
	s.id,
	s.ident,
	CASE s.airporttype
		WHEN 'large_airport' THEN 1
		WHEN 'medium_airport' THEN 2
	END,
	s.airportname,
	TRY_CONVERT(DECIMAL(12, 9), NULLIF(s.lat, '')),
	TRY_CONVERT(DECIMAL(12, 9), NULLIF(s.lng, '')),
	TRY_CONVERT(INT, NULLIF(s.elevation_ft, '')),
	cy.countryid,
	r.regionid,
	NULLIF(s.municipality, ''),
	CASE NULLIF(s.scheduled_service, '')
		WHEN 'yes' THEN CAST(1 AS BIT)
		WHEN 'no' THEN CAST(0 AS BIT)
	END,
	NULLIF(s.icao_code, ''),
	NULLIF(s.iata_code, ''),
	NULLIF(s.gps_code, ''),
	NULLIF(s.local_code, ''),
	NULLIF(s.home_link, ''),
	NULLIF(s.wikipedia_link, ''),
	NULLIF(s.keywords, '')
FROM dbo.airport_stg AS s
INNER JOIN dbo.country AS cy ON cy.code = NULLIF(s.iso_country, '')
INNER JOIN dbo.region AS r ON r.code = NULLIF(s.iso_region, '')
WHERE s.airporttype IN ('large_airport', 'medium_airport');
GO

-- Fill ICAO second-letter rows missing from the seed (mainly K/C/Y local identifiers)
WITH prefix_country AS (
	SELECT
		LEFT(a.icao_code, 1) AS icao_first,
		SUBSTRING(a.icao_code, 2, 1) AS icao_second,
		c.countryname AS second_name,
		COUNT(*) AS n
	FROM dbo.airport AS a
	INNER JOIN dbo.country AS c ON c.countryid = a.airport_country
	WHERE a.icao_code IS NOT NULL AND LEN(a.icao_code) = 4
	GROUP BY LEFT(a.icao_code, 1), SUBSTRING(a.icao_code, 2, 1), c.countryname
),
ranked AS (
	SELECT
		icao_first,
		icao_second,
		second_name,
		ROW_NUMBER() OVER (PARTITION BY icao_first, icao_second ORDER BY n DESC) AS rn
	FROM prefix_country
)
INSERT INTO dbo.icao_second (icao_first, icao_second, second_name)
SELECT r.icao_first, r.icao_second, r.second_name
FROM ranked AS r
WHERE r.rn = 1
AND NOT EXISTS (
	SELECT 1
	FROM dbo.icao_second AS s
	WHERE s.icao_first = r.icao_first AND s.icao_second = r.icao_second
);

INSERT INTO dbo.icao_last2 (icao_first, icao_second, icao_last2, last2_name)
SELECT
	LEFT(a.icao_code, 1),
	SUBSTRING(a.icao_code, 2, 1),
	SUBSTRING(a.icao_code, 3, 2),
	a.airportname
FROM dbo.airport AS a
WHERE a.icao_code IS NOT NULL AND LEN(a.icao_code) = 4;
GO

DROP TABLE dbo.airport_stg;
DROP TABLE dbo.region_stg;
DROP TABLE dbo.country_stg;
GO

/*
select * from country
select * from region
select * from continent
select * from icao_first
select top 20 * from icao_second
select top 20 * from icao_last2
select airport.ident, airport.icao_code, icao_first.first_name, icao_second.second_name, icao_last2.last2_name
from airport
join icao_first on icao_first.icao_first = left(airport.icao_code, 1)
join icao_second on icao_second.icao_first = left(airport.icao_code, 1)
	and icao_second.icao_second = substring(airport.icao_code, 2, 1)
join icao_last2 on icao_last2.icao_first = left(airport.icao_code, 1)
	and icao_last2.icao_second = substring(airport.icao_code, 2, 1)
	and icao_last2.icao_last2 = substring(airport.icao_code, 3, 2)
where airport_type = 1 and airport.icao_code is not null

*/
select icao_code,gps_code,nav_code  
from airport
where gps_code is null

select icao_code,gps_code,nav_code 
from airport
where icao_code is null

select local_code,iata_code,airportname
from airport
where local_code <> iata_code
