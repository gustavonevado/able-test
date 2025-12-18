-- CreateTable
CREATE TABLE "PriceTick" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "symbol" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "PriceTick_symbol_timestamp_idx" ON "PriceTick"("symbol", "timestamp");
