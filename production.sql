IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Customers] (
    [Id] int NOT NULL IDENTITY,
    [FirstName] nvarchar(max) NOT NULL,
    [LastName] nvarchar(max) NOT NULL,
    [Email] nvarchar(max) NOT NULL,
    [PhoneNumber] nvarchar(max) NOT NULL,
    [DriverLicenceNumber] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Customers] PRIMARY KEY ([Id])
);

CREATE TABLE [Vehicles] (
    [Id] int NOT NULL IDENTITY,
    [Make] nvarchar(50) NOT NULL,
    [Model] nvarchar(50) NOT NULL,
    [Year] int NOT NULL,
    [PlateNumber] nvarchar(20) NOT NULL,
    [DailyRate] decimal(18,2) NOT NULL,
    [Status] int NOT NULL,
    [IsDeleted] bit NOT NULL,
    CONSTRAINT [PK_Vehicles] PRIMARY KEY ([Id])
);

CREATE TABLE [Bookings] (
    [Id] int NOT NULL IDENTITY,
    [CustomerId] int NOT NULL,
    [VehicleId] int NOT NULL,
    [StartDate] datetime2 NOT NULL,
    [EndDate] datetime2 NOT NULL,
    [TotalCost] decimal(18,2) NOT NULL,
    [Status] int NOT NULL,
    CONSTRAINT [PK_Bookings] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Bookings_Customers_CustomerId] FOREIGN KEY ([CustomerId]) REFERENCES [Customers] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_Bookings_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE NO ACTION
);

CREATE TABLE [MaintenanceLogs] (
    [Id] int NOT NULL IDENTITY,
    [VehicleId] int NOT NULL,
    [MaintenanceDate] datetime2 NOT NULL,
    [Cost] decimal(18,2) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_MaintenanceLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_MaintenanceLogs_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_Bookings_CustomerId] ON [Bookings] ([CustomerId]);

CREATE INDEX [IX_Bookings_VehicleId] ON [Bookings] ([VehicleId]);

CREATE INDEX [IX_MaintenanceLogs_VehicleId] ON [MaintenanceLogs] ([VehicleId]);

CREATE UNIQUE INDEX [IX_Vehicles_PlateNumber] ON [Vehicles] ([PlateNumber]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260624154035_InitialCreate', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var nvarchar(max);
SELECT @var = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Bookings]') AND [c].[name] = N'Status');
IF @var IS NOT NULL EXEC(N'ALTER TABLE [Bookings] DROP CONSTRAINT ' + @var + ';');
ALTER TABLE [Bookings] ALTER COLUMN [Status] nvarchar(max) NOT NULL;

CREATE TABLE [Reviews] (
    [Id] int NOT NULL IDENTITY,
    [VehicleId] int NOT NULL,
    [CustomerId] int NOT NULL,
    [Rating] int NOT NULL,
    [Comment] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Reviews] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Reviews_Vehicles_VehicleId] FOREIGN KEY ([VehicleId]) REFERENCES [Vehicles] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_Reviews_VehicleId] ON [Reviews] ([VehicleId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260708191928_AddReviewsTable', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Customers] ADD [RefreshToken] nvarchar(max) NULL;

ALTER TABLE [Customers] ADD [RefreshTokenExpiryTime] datetime2 NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260709151804_AddRefreshTokens', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Bookings] ADD [PickupLocation] nvarchar(max) NOT NULL DEFAULT N'';

ALTER TABLE [Bookings] ADD [ReturnLocation] nvarchar(max) NOT NULL DEFAULT N'';

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260714142512_AddLocationsToBookings', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Customers] ADD [PasswordHash] varbinary(max) NOT NULL DEFAULT 0x;

ALTER TABLE [Customers] ADD [PasswordSalt] varbinary(max) NOT NULL DEFAULT 0x;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260721162929_AddPasswordToCustomer', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Vehicles] ADD [Category] nvarchar(max) NOT NULL DEFAULT N'';

ALTER TABLE [Vehicles] ADD [ImageUrl] nvarchar(max) NOT NULL DEFAULT N'';

CREATE INDEX [IX_Reviews_CustomerId] ON [Reviews] ([CustomerId]);

ALTER TABLE [Reviews] ADD CONSTRAINT [FK_Reviews_Customers_CustomerId] FOREIGN KEY ([CustomerId]) REFERENCES [Customers] ([Id]) ON DELETE CASCADE;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260803154211_AddCategoryAndImageUrlToVehicle', N'10.0.10');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var1 nvarchar(max);
SELECT @var1 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Vehicles]') AND [c].[name] = N'Category');
IF @var1 IS NOT NULL EXEC(N'ALTER TABLE [Vehicles] DROP CONSTRAINT ' + @var1 + ';');
ALTER TABLE [Vehicles] DROP COLUMN [Category];

DECLARE @var2 nvarchar(max);
SELECT @var2 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Vehicles]') AND [c].[name] = N'ImageUrl');
IF @var2 IS NOT NULL EXEC(N'ALTER TABLE [Vehicles] DROP CONSTRAINT ' + @var2 + ';');
ALTER TABLE [Vehicles] ALTER COLUMN [ImageUrl] nvarchar(max) NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260803155247_AddImageUrlToVehicle', N'10.0.10');

COMMIT;
GO

