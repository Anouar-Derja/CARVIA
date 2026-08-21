Create table Customers (
Id int Identity(1,1) Primary Key,
FirstName Nvarchar(50) Not Null,
LastName Nvarchar(50) Not Null,
Email Nvarchar(50) Not Null Unique,
PhoneNumber Nvarchar(50) Not Null ,
DriverLicenceNumber Nvarchar(50) Not Null Unique,
);
create table Vehicles(
Id int Identity(1,1) Primary key,
Make  Nvarchar(50) Not Null,
Model  Nvarchar(50) Not Null,
[Year] Int Not Null,
PlateNumber Nvarchar(50) Not Null Unique,
DailyRate Decimal(18,2) Not Null,
[status] int not null Default 0,
IsDeleted Bit Not Null Default 0,
);
create Table Booking (
Id int identity(1,1) Primary key,
CustomerId  Int Not null,
VehicleId int not null,
StartDate DateTime2 not null,
EndDate DATETIME2 not null,
TotalCost DECIMAL(18,2) NOT NULL,
[status] int not null Default 0

)