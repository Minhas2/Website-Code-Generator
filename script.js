
const csvFile = document.getElementById("csvFile");
const categoryButtons = document.querySelectorAll(".category-btn");
const connectFolderBtn = document.getElementById("connectFolderBtn");
const refreshCategoryBtn = document.getElementById("refreshCategoryBtn");
const folderStatus = document.getElementById("folderStatus");
const activeCategoryLabel = document.getElementById("activeCategoryLabel");
const importMessage = document.getElementById("importMessage");
const productTableBody = document.getElementById("productTableBody");
const productCount = document.getElementById("productCount");

const sortPriceBtn = document.getElementById("sortPriceBtn");
const sortBarcodeBtn = document.getElementById("sortBarcodeBtn");

const showCostPrice = document.getElementById("showCostPrice");
const showRetailPrice = document.getElementById("showRetailPrice");
const showDiscountPrice = document.getElementById("showDiscountPrice");

const selectAllPricesBtn = document.getElementById("selectAllPricesBtn");
const deselectAllPricesBtn = document.getElementById("deselectAllPricesBtn");

const customColumnName = document.getElementById("customColumnName");
const addCustomColumnBtn = document.getElementById("addCustomColumnBtn");
const customColumnsList = document.getElementById("customColumnsList");

const strModeCheckbox = document.getElementById("strModeCheckbox");
const strModeActions = document.getElementById("strModeActions");
const generateStrTxtBtn = document.getElementById("generateStrTxtBtn");
const showStrSummaryBtn = document.getElementById("showStrSummaryBtn");

const refreshPreviewBtn = document.getElementById("refreshPreviewBtn");
const previewFilledBtn = document.getElementById("previewFilledBtn");
const createPdfBtn = document.getElementById("createPdfBtn");
const printFullSheetBtn = document.getElementById("printFullSheetBtn");

const printPagesContainer = document.getElementById("printPagesContainer");
const fullPreviewSection = document.getElementById("fullPreviewSection");
const customizationSection = document.getElementById("customizationSection");

const filledPreviewSection = document.getElementById("filledPreviewSection");
const filledPagesContainer = document.getElementById("filledPagesContainer");
const createFilledPdfBtn = document.getElementById("createFilledPdfBtn");
const printFilledBtn = document.getElementById("printFilledBtn");
const backToCustomizationBtn = document.getElementById("backToCustomizationBtn");

const strSummarySection = document.getElementById("strSummarySection");
const backToCustomizationFromStrBtn = document.getElementById("backToCustomizationFromStrBtn");
const refreshStrSummaryBtn = document.getElementById("refreshStrSummaryBtn");
const strSummaryTableBody = document.getElementById("strSummaryTableBody");
const strTotalPieces = document.getElementById("strTotalPieces");
const strTotalValue = document.getElementById("strTotalValue");
const strProductCount = document.getElementById("strProductCount");
const strTableTotalPieces = document.getElementById("strTableTotalPieces");
const strTableTotalValue = document.getElementById("strTableTotalValue");
const strSummaryMessage = document.getElementById("strSummaryMessage");

const openStrMergeBtn = document.getElementById("openStrMergeBtn");
const strMergeSection = document.getElementById("strMergeSection");
const mergeBoysCheckbox = document.getElementById("mergeBoysCheckbox");
const mergeMenCheckbox = document.getElementById("mergeMenCheckbox");
const mergeGirlsCheckbox = document.getElementById("mergeGirlsCheckbox");
const selectAllMergeCategoriesBtn = document.getElementById("selectAllMergeCategoriesBtn");
const selectActiveMergeCategoryBtn = document.getElementById("selectActiveMergeCategoryBtn");
const previewMergedStrBtn = document.getElementById("previewMergedStrBtn");
const downloadMergedStrBtn = document.getElementById("downloadMergedStrBtn");
const clearSelectedStrBtn = document.getElementById("clearSelectedStrBtn");
const backFromStrMergeBtn = document.getElementById("backFromStrMergeBtn");
const mergedStrTotalPieces = document.getElementById("mergedStrTotalPieces");
const mergedStrProductCount = document.getElementById("mergedStrProductCount");
const mergedStrBarcodeCount = document.getElementById("mergedStrBarcodeCount");
const mergedStrMessage = document.getElementById("mergedStrMessage");
const mergedStrTableBody = document.getElementById("mergedStrTableBody");

const previewMergedValueSummaryBtn = document.getElementById("previewMergedValueSummaryBtn");
const mergedValueSummarySection = document.getElementById("mergedValueSummarySection");
const mergedValueTotalPieces = document.getElementById("mergedValueTotalPieces");
const mergedValueGrandTotal = document.getElementById("mergedValueGrandTotal");
const mergedValueProductCount = document.getElementById("mergedValueProductCount");
const mergedValueSummaryMessage = document.getElementById("mergedValueSummaryMessage");
const mergedValueSummaryTableBody = document.getElementById("mergedValueSummaryTableBody");
const mergedValueTablePieces = document.getElementById("mergedValueTablePieces");
const mergedValueTableTotal = document.getElementById("mergedValueTableTotal");
const refreshMergedValueSummaryBtn = document.getElementById("refreshMergedValueSummaryBtn");
const hideMergedValueSummaryBtn = document.getElementById("hideMergedValueSummaryBtn");

const LEGACY_CUSTOM_COLUMNS_KEY = "productSheetCustomColumns_v2";
const LEGACY_CUSTOM_VALUES_KEY = "productSheetCustomValues_v2";
const DIRECTORY_DB_NAME = "11DegreeProductManagerDB";
const DIRECTORY_STORE_NAME = "settings";
const DIRECTORY_HANDLE_KEY = "csvDirectoryHandle";
const ACTIVE_CATEGORY_KEY = "11DegreeActiveCategory";
const STR_QUANTITY_KEY = "__strQuantity";

const CATEGORY_FILES = {
    boys: "Boy.CSV",
    men: "Men.CSV",
    girls: "Girl.CSV"
};

const CATEGORY_LABELS = {
    boys: "Boys",
    men: "Men",
    girls: "Girls"
};

let products = [];
let customColumns = [];
let customValues = {};
let activeCategory = localStorage.getItem(ACTIVE_CATEGORY_KEY) || "boys";
let csvDirectoryHandle = null;

const PAGE_SIZE = 22;

/* -------------------------------
   Storage
-------------------------------- */

function categoryStorageKey(type, category = activeCategory) {
    return `11Degree_${category}_${type}_v1`;
}

function categoryCatalogStorageKey(category) {
    return `11Degree_${category}_productCatalog_v1`;
}

function loadStorage() {
    try {
        const columnsKey = categoryStorageKey("customColumns");
        const valuesKey = categoryStorageKey("customValues");

        let storedColumns = localStorage.getItem(columnsKey);
        let storedValues = localStorage.getItem(valuesKey);

        if (activeCategory === "boys" && storedColumns === null) {
            storedColumns = localStorage.getItem(LEGACY_CUSTOM_COLUMNS_KEY);
            if (storedColumns !== null) {
                localStorage.setItem(columnsKey, storedColumns);
            }
        }

        if (activeCategory === "boys" && storedValues === null) {
            storedValues = localStorage.getItem(LEGACY_CUSTOM_VALUES_KEY);
            if (storedValues !== null) {
                localStorage.setItem(valuesKey, storedValues);
            }
        }

        customColumns = JSON.parse(storedColumns || "[]");
        customValues = JSON.parse(storedValues || "{}");

        if (!Array.isArray(customColumns)) customColumns = [];

        if (
            typeof customValues !== "object" ||
            customValues === null ||
            Array.isArray(customValues)
        ) {
            customValues = {};
        }
    } catch (error) {
        customColumns = [];
        customValues = {};
        console.error("Could not load category data:", error);
    }

    renderCustomColumns();
}

function saveStorage() {
    localStorage.setItem(
        categoryStorageKey("customColumns"),
        JSON.stringify(customColumns)
    );

    localStorage.setItem(
        categoryStorageKey("customValues"),
        JSON.stringify(customValues)
    );
}

function getProductKey(product) {
    return `${product.barcode}||${product.name}`;
}

function getProductValues(product) {
    const key = getProductKey(product);

    if (!customValues[key]) {
        customValues[key] = {};
    }

    return customValues[key];
}

/* -------------------------------
   Helpers
-------------------------------- */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "0.00";

    return number.toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatCurrency(value) {
    return "Rs. " + formatNumber(value);
}

function getNumber(value) {
    if (value === null || value === undefined) return 0;

    const cleaned = String(value).replace(/,/g, "").trim();
    const number = Number(cleaned);

    return Number.isFinite(number) ? number : 0;
}

function normalizeHeading(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[\s_\-./()]/g, "");
}

function findColumn(row, possibleNames) {
    const keys = Object.keys(row);

    for (const name of possibleNames) {
        const target = normalizeHeading(name);

        const found = keys.find(key =>
            normalizeHeading(key) === target
        );

        if (found !== undefined) {
            return row[found];
        }
    }

    return "";
}

function getBarcodeValue(product) {
    return String(product.barcode ?? "").trim();
}

/* -------------------------------
   CSV Import
-------------------------------- */

csvFile.addEventListener("change", function (event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
        importMessage.textContent = "Please select a CSV file.";
        return;
    }

    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: function (results) {
            importProducts(results.data, `Manually imported ${file.name}`);
        },
        error: function () {
            importMessage.textContent = "Unable to read this CSV file.";
        }
    });
});

function openDirectoryDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DIRECTORY_DB_NAME, 1);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(DIRECTORY_STORE_NAME)) {
                db.createObjectStore(DIRECTORY_STORE_NAME);
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveDirectoryHandle(handle) {
    const db = await openDirectoryDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(DIRECTORY_STORE_NAME, "readwrite");

        transaction.objectStore(DIRECTORY_STORE_NAME).put(
            handle,
            DIRECTORY_HANDLE_KEY
        );

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getSavedDirectoryHandle() {
    const db = await openDirectoryDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(DIRECTORY_STORE_NAME, "readonly");

        const request = transaction
            .objectStore(DIRECTORY_STORE_NAME)
            .get(DIRECTORY_HANDLE_KEY);

        request.onsuccess = () => {
            const result = request.result || null;
            db.close();
            resolve(result);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

async function ensureDirectoryPermission() {
    if (!csvDirectoryHandle) return false;

    let permission = await csvDirectoryHandle.queryPermission({
        mode: "read"
    });

    if (permission !== "granted") {
        permission = await csvDirectoryHandle.requestPermission({
            mode: "read"
        });
    }

    return permission === "granted";
}

connectFolderBtn.addEventListener("click", async function () {
    if (!window.showDirectoryPicker) {
        folderStatus.textContent =
            "Your browser does not support folder access. Use the latest Chrome or Edge and open this website through localhost (for example, VS Code Live Server).";
        return;
    }

    try {
        csvDirectoryHandle = await window.showDirectoryPicker({
            mode: "read"
        });

        await saveDirectoryHandle(csvDirectoryHandle);

        folderStatus.textContent =
            `Connected folder: ${csvDirectoryHandle.name}. Reading Boy.CSV, Men.CSV and Girl.CSV from this folder.`;

        await loadLatestCategoryCSV();
    } catch (error) {
        if (error.name !== "AbortError") {
            folderStatus.textContent =
                `Could not connect folder: ${error.message}`;
        }
    }
});

async function findCategoryFileHandle(directoryHandle, expectedName) {
    const expected = expectedName.toLowerCase();

    for await (const [name, handle] of directoryHandle.entries()) {
        if (
            handle.kind === "file" &&
            name.toLowerCase() === expected
        ) {
            return handle;
        }
    }

    return null;
}

async function loadLatestCategoryCSV() {
    if (!csvDirectoryHandle) {
        folderStatus.textContent =
            "Connect the folder containing Boy.CSV, Men.CSV and Girl.CSV first.";
        return;
    }

    try {
        const permitted = await ensureDirectoryPermission();

        if (!permitted) {
            folderStatus.textContent =
                "Folder permission was not granted. Click Connect / Change CSV Folder and select the folder again.";
            return;
        }

        const filename = CATEGORY_FILES[activeCategory];

        const fileHandle = await findCategoryFileHandle(
            csvDirectoryHandle,
            filename
        );

        if (!fileHandle) {
            folderStatus.textContent =
                `${filename} was not found in the connected folder. Check the file name and try Refresh Latest CSV.`;
            return;
        }

        const file = await fileHandle.getFile();

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: function (results) {
                importProducts(
                    results.data,
                    `Loaded latest ${filename} (${new Date(file.lastModified).toLocaleString()})`
                );

                folderStatus.textContent =
                    `Connected: ${csvDirectoryHandle.name} | Latest ${filename} loaded. Last modified: ${new Date(file.lastModified).toLocaleString()}`;
            },
            error: function () {
                folderStatus.textContent =
                    `Could not read ${filename}. Make sure it is a valid CSV file.`;
            }
        });
    } catch (error) {
        folderStatus.textContent =
            `Could not refresh CSV: ${error.message}`;
    }
}

refreshCategoryBtn.addEventListener("click", loadLatestCategoryCSV);

categoryButtons.forEach(button => {
    button.addEventListener("click", async function () {
        const nextCategory = button.dataset.category;

        if (!CATEGORY_FILES[nextCategory]) return;

        activeCategory = nextCategory;
        localStorage.setItem(ACTIVE_CATEGORY_KEY, activeCategory);

        products = [];

        renderProductTable();
        buildFullPreview();
        updateCategoryUI();
        loadStorage();

        await loadLatestCategoryCSV();
    });
});

function updateCategoryUI() {
    categoryButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === activeCategory
        );
    });

    activeCategoryLabel.textContent =
        `Current category: ${CATEGORY_LABELS[activeCategory]}`;
}

async function initializeFolderConnection() {
    updateCategoryUI();
    loadStorage();
    renderProductTable();

    try {
        csvDirectoryHandle = await getSavedDirectoryHandle();

        if (csvDirectoryHandle) {
            const permission = await csvDirectoryHandle.queryPermission({
                mode: "read"
            });

            if (permission === "granted") {
                folderStatus.textContent =
                    `Restored folder connection: ${csvDirectoryHandle.name}. Loading latest ${CATEGORY_FILES[activeCategory]}...`;

                await loadLatestCategoryCSV();
            } else {
                folderStatus.textContent =
                    `Folder remembered: ${csvDirectoryHandle.name}. Click Refresh Latest CSV or reconnect if the browser asks for permission.`;
            }
        }
    } catch (error) {
        folderStatus.textContent =
            "Connect your CSV folder to load category files automatically.";
    }
}

function convertCsvRowsToProducts(rows) {
    return rows.map(row => {
        const barcode = String(findColumn(row, [
            "Product Code",
            "Barcode",
            "Item Code",
            "ProductCode",
            "Code"
        ]) || "").trim();

        const name = String(findColumn(row, [
            "Product Name",
            "Name",
            "Item Name",
            "ProductName",
            "ItemName"
        ]) || "").trim();

        const costRaw = findColumn(row, [
            "Cost Price",
            "CostPrice",
            "Purchase Price"
        ]);

        const retailRaw = findColumn(row, [
            "Retail Price",
            "Price",
            "Original Price",
            "Sale Price"
        ]);

        const discountRaw = findColumn(row, [
            "Discount Price",
            "Price After Discount",
            "After Discount Price",
            "DiscountPrice"
        ]);

        return {
            barcode,
            name,
            costPrice: getNumber(costRaw),
            retailPrice: getNumber(retailRaw),
            discountPrice: getNumber(discountRaw),
            hasDiscountPrice:
                String(discountRaw ?? "").trim() !== "" &&
                Number.isFinite(getNumber(discountRaw))
        };
    }).filter(product => product.barcode || product.name);
}

function importProducts(rows, sourceMessage = "CSV imported") {
    products = convertCsvRowsToProducts(rows);

    try {
        localStorage.setItem(
            categoryCatalogStorageKey(activeCategory),
            JSON.stringify(products)
        );
    } catch (error) {
        console.warn("Could not save the product catalogue locally:", error);
    }

    sortByDiscountPrice();

    importMessage.textContent =
        `${sourceMessage}: ${products.length} products loaded for ${CATEGORY_LABELS[activeCategory]}.`;

    renderProductTable();
    buildFullPreview();
}

/* -------------------------------
   Sorting
-------------------------------- */

function sortByDiscountPrice() {
    products.sort((a, b) => {
        const difference = a.discountPrice - b.discountPrice;

        if (difference !== 0) return difference;

        return a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: "base"
        });
    });
}

function compareBarcodes(a, b) {
    const barcodeA = getBarcodeValue(a);
    const barcodeB = getBarcodeValue(b);

    if (/^\d+$/.test(barcodeA) && /^\d+$/.test(barcodeB)) {
        try {
            const numberA = BigInt(barcodeA);
            const numberB = BigInt(barcodeB);

            if (numberA < numberB) return -1;
            if (numberA > numberB) return 1;

            return barcodeA.localeCompare(barcodeB);
        } catch (error) {
            // Use the text comparison below if numeric conversion fails.
        }
    }

    return barcodeA.localeCompare(barcodeB, undefined, {
        numeric: true,
        sensitivity: "base"
    });
}

function sortByBarcodeAscending() {
    products.sort(compareBarcodes);
    renderProductTable();
    buildFullPreview();

    importMessage.textContent =
        "Products arranged by barcode in ascending order.";
}

sortBarcodeBtn.addEventListener("click", sortByBarcodeAscending);

sortPriceBtn.addEventListener("click", function () {
    sortByDiscountPrice();
    renderProductTable();
    buildFullPreview();

    importMessage.textContent =
        "Products arranged by discount price.";
});

/* -------------------------------
   Product Table
-------------------------------- */

function renderProductTable() {
    productCount.textContent = `${products.length} products`;

    if (products.length === 0) {
        productTableBody.innerHTML = `
            <tr><td colspan="5">No products found.</td></tr>
        `;
        return;
    }

    productTableBody.innerHTML = products.map(product => `
        <tr>
            <td>${escapeHTML(product.barcode)}</td>
            <td>${escapeHTML(product.name)}</td>
            <td>${formatNumber(product.costPrice)}</td>
            <td>${formatNumber(product.retailPrice)}</td>
            <td>${formatNumber(product.discountPrice)}</td>
        </tr>
    `).join("");
}

/* -------------------------------
   Price Selection
-------------------------------- */

function getPriceColumns() {
    const columns = [];

    if (showCostPrice.checked) {
        columns.push({
            key: "costPrice",
            label: "Cost Price"
        });
    }

    if (showRetailPrice.checked) {
        columns.push({
            key: "retailPrice",
            label: "Retail Price"
        });
    }

    if (showDiscountPrice.checked) {
        columns.push({
            key: "discountPrice",
            label: "Price After Discount"
        });
    }

    return columns;
}

selectAllPricesBtn.addEventListener("click", function () {
    showCostPrice.checked = true;
    showRetailPrice.checked = true;
    showDiscountPrice.checked = true;
});

deselectAllPricesBtn.addEventListener("click", function () {
    showCostPrice.checked = false;
    showRetailPrice.checked = false;
    showDiscountPrice.checked = false;
});

/* -------------------------------
   Custom Columns
-------------------------------- */

function renderCustomColumns() {
    customColumnsList.innerHTML = "";

    customColumns.forEach((column, index) => {
        const item = document.createElement("div");
        item.className = "custom-column-item";

        item.innerHTML = `
            <strong>${escapeHTML(column)}</strong>
            <button type="button" data-index="${index}">Remove</button>
        `;

        item.querySelector("button").addEventListener("click", function () {
            removeCustomColumn(index);
        });

        customColumnsList.appendChild(item);
    });
}

addCustomColumnBtn.addEventListener("click", function () {
    const name = customColumnName.value.trim();

    if (!name) {
        alert("Please enter a column name.");
        return;
    }

    if (customColumns.some(column =>
        column.toLowerCase() === name.toLowerCase()
    )) {
        alert("This column already exists.");
        return;
    }

    customColumns.push(name);
    customColumnName.value = "";

    saveStorage();
    renderCustomColumns();
    buildFullPreview();
});

function removeCustomColumn(index) {
    const removedColumn = customColumns[index];

    if (!confirm(`Remove "${removedColumn}" column?`)) return;

    customColumns.splice(index, 1);

    saveStorage();
    renderCustomColumns();
    buildFullPreview();
}

/* -------------------------------
   STR Mode
-------------------------------- */

strModeCheckbox.addEventListener("change", function () {
    strModeActions.classList.toggle(
        "hidden",
        !strModeCheckbox.checked
    );

    buildFullPreview();
});

/* -------------------------------
   Preview Columns
-------------------------------- */

function getPreviewColumns() {
    const columns = [
        {
            key: "barcode",
            label: "Barcode",
            editable: false
        },
        {
            key: "name",
            label: "Item Name",
            editable: false
        }
    ];

    getPriceColumns().forEach(column => {
        columns.push({
            key: column.key,
            label: column.label,
            editable: false
        });
    });

    customColumns.forEach(column => {
        columns.push({
            key: column,
            label: column,
            editable: true
        });
    });

    if (strModeCheckbox.checked) {
        columns.push({
            key: STR_QUANTITY_KEY,
            label: "STR Quantity",
            editable: true
        });
    }

    return columns;
}

function getProductCellValue(product, column) {
    if (column.key === "barcode") return product.barcode;
    if (column.key === "name") return product.name;

    if (column.key === "costPrice") return formatNumber(product.costPrice);
    if (column.key === "retailPrice") return formatNumber(product.retailPrice);
    if (column.key === "discountPrice") return formatNumber(product.discountPrice);

    const values = getProductValues(product);
    return values[column.key] ?? "";
}

/* -------------------------------
   Build Preview Pages
-------------------------------- */

function buildFullPreview() {
    if (!products.length) {
        printPagesContainer.innerHTML = "<p>Import products first.</p>";
        return;
    }

    const columns = getPreviewColumns();
    printPagesContainer.innerHTML = "";

    for (let start = 0; start < products.length; start += PAGE_SIZE) {
        const pageProducts = products.slice(start, start + PAGE_SIZE);

        const page = createPrintPage(
            pageProducts,
            columns,
            start / PAGE_SIZE + 1,
            false
        );

        printPagesContainer.appendChild(page);
    }
}

function createPrintPage(pageProducts, columns, pageNumber, filledOnly) {
    const page = document.createElement("div");
    page.className = "print-page";

    const heading = document.createElement("h3");
    heading.textContent = filledOnly
        ? `11 Degree - ${CATEGORY_LABELS[activeCategory]} - Saved Product Entries`
        : `11 Degree - ${CATEGORY_LABELS[activeCategory]} - Product Checking Sheet`;

    page.appendChild(heading);

    const table = document.createElement("table");
    table.className = "print-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    columns.forEach(column => {
        const th = document.createElement("th");
        th.textContent = column.label;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    pageProducts.forEach(product => {
        const row = document.createElement("tr");
        const values = getProductValues(product);

        columns.forEach(column => {
            const cell = document.createElement("td");

            if (column.editable) {
                const input = document.createElement("input");

                input.type = "text";
                input.value = values[column.key] ?? "";
                input.dataset.productKey = getProductKey(product);
                input.dataset.columnKey = column.key;

                input.addEventListener("input", handleCellEdit);

                cell.className = "editable-cell";
                cell.appendChild(input);
            } else {
                cell.textContent = getProductCellValue(product, column);
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    page.appendChild(table);

    const pageNumberElement = document.createElement("div");
    pageNumberElement.className = "print-page-number";
    pageNumberElement.textContent = `Page ${pageNumber}`;

    page.appendChild(pageNumberElement);

    return page;
}

/* -------------------------------
   Save Edited Cells
-------------------------------- */

function handleCellEdit(event) {
    const input = event.target;
    const productKey = input.dataset.productKey;
    const columnKey = input.dataset.columnKey;

    if (!productKey || !columnKey) return;

    if (!customValues[productKey]) {
        customValues[productKey] = {};
    }

    customValues[productKey][columnKey] = input.value;
    saveStorage();
}

/* -------------------------------
   Saved Entries Preview
-------------------------------- */

function hasEnteredInformation(product) {
    const values = getProductValues(product);

    const customEntered = customColumns.some(column =>
        String(values[column] ?? "").trim() !== ""
    );

    const strEntered = strModeCheckbox.checked &&
        String(values[STR_QUANTITY_KEY] ?? "").trim() !== "";

    return customEntered || strEntered;
}

function buildFilledPreview() {
    const filledProducts = products.filter(hasEnteredInformation);
    filledPagesContainer.innerHTML = "";

    if (!filledProducts.length) {
        filledPagesContainer.innerHTML =
            "<p>No saved entries found yet.</p>";
        return;
    }

    const columns = getPreviewColumns();

    for (let start = 0; start < filledProducts.length; start += PAGE_SIZE) {
        const pageProducts = filledProducts.slice(start, start + PAGE_SIZE);

        const page = createPrintPage(
            pageProducts,
            columns,
            start / PAGE_SIZE + 1,
            true
        );

        filledPagesContainer.appendChild(page);
    }
}

previewFilledBtn.addEventListener("click", function () {
    if (!products.length) {
        alert("Import products first.");
        return;
    }

    buildFilledPreview();

    fullPreviewSection.classList.add("hidden");
    customizationSection.classList.add("hidden");
    strSummarySection.classList.add("hidden");
    filledPreviewSection.classList.remove("hidden");

    window.scrollTo(0, 0);
});

backToCustomizationBtn.addEventListener("click", function () {
    filledPreviewSection.classList.add("hidden");
    strSummarySection.classList.add("hidden");
    fullPreviewSection.classList.remove("hidden");
    customizationSection.classList.remove("hidden");
});

/* -------------------------------
   Refresh Preview
-------------------------------- */

refreshPreviewBtn.addEventListener("click", function () {
    buildFullPreview();
    alert("Preview refreshed.");
});

/* -------------------------------
   STR TXT Export
-------------------------------- */

generateStrTxtBtn.addEventListener("click", function () {
    if (!strModeCheckbox.checked) {
        alert("Please enable STR Mode first.");
        return;
    }

    const lines = [];
    const invalidProducts = [];

    products.forEach(product => {
        const values = getProductValues(product);

        const quantityText = String(
            values[STR_QUANTITY_KEY] ?? ""
        ).trim();

        if (!quantityText) return;

        const quantity = Number(quantityText);

        if (
            !/^\d+$/.test(quantityText) ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            !product.barcode
        ) {
            invalidProducts.push(product.name || product.barcode);
            return;
        }

        lines.push(`${product.barcode},${quantity}`);
    });

    if (!lines.length) {
        alert("No valid STR quantities found.");
        return;
    }

    const blob = new Blob(
        [lines.join("\n")],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "STR_Quantities.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    if (invalidProducts.length) {
        alert(
            "TXT generated, but these entries were skipped because their quantity or barcode was invalid:\n" +
            invalidProducts.join("\n")
        );
    }
});

/* -------------------------------
   Single-category STR Value Summary
-------------------------------- */

function buildStrSummary() {
    let totalPieces = 0;
    let totalValue = 0;
    let includedProducts = 0;
    let invalidEntries = 0;

    const rows = [];

    products.forEach(product => {
        const values = getProductValues(product);

        const quantityText = String(
            values[STR_QUANTITY_KEY] ?? ""
        ).trim();

        if (!quantityText) return;

        const quantity = Number(quantityText);
        const price = Number(product.discountPrice);

        if (
            !/^\d+$/.test(quantityText) ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            invalidEntries++;
            return;
        }

        const lineTotal = quantity * price;

        totalPieces += quantity;
        totalValue += lineTotal;
        includedProducts++;

        rows.push({
            barcode: product.barcode,
            name: product.name,
            quantity,
            price,
            lineTotal
        });
    });

    strSummaryTableBody.innerHTML = "";

    if (!rows.length) {
        strSummaryTableBody.innerHTML = `
            <tr><td colspan="5">No valid STR quantities entered.</td></tr>
        `;
    } else {
        rows.forEach(item => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.barcode)}</td>
                <td>${escapeHTML(item.name)}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.price)}</td>
                <td>${formatCurrency(item.lineTotal)}</td>
            `;

            strSummaryTableBody.appendChild(row);
        });
    }

    strTotalPieces.textContent = totalPieces.toLocaleString("en-PK");
    strTotalValue.textContent = formatCurrency(totalValue);
    strProductCount.textContent = includedProducts;

    strTableTotalPieces.textContent =
        totalPieces.toLocaleString("en-PK");

    strTableTotalValue.textContent = formatCurrency(totalValue);

    strSummaryMessage.textContent = invalidEntries > 0
        ? `${invalidEntries} invalid STR entries were excluded. Check that quantities are positive whole numbers and prices are valid.`
        : "";
}

showStrSummaryBtn.addEventListener("click", function () {
    if (!products.length) {
        alert("Import products first.");
        return;
    }

    if (!strModeCheckbox.checked) {
        alert("Please enable STR Mode first.");
        return;
    }

    buildStrSummary();

    customizationSection.classList.add("hidden");
    fullPreviewSection.classList.add("hidden");
    filledPreviewSection.classList.add("hidden");
    strSummarySection.classList.remove("hidden");

    window.scrollTo(0, 0);
});

refreshStrSummaryBtn.addEventListener("click", buildStrSummary);

backToCustomizationFromStrBtn.addEventListener("click", function () {
    strSummarySection.classList.add("hidden");
    customizationSection.classList.remove("hidden");
    fullPreviewSection.classList.remove("hidden");
});

/* -------------------------------
   Cross-category STR merge and clearing
-------------------------------- */

function getMergeCategoryCheckboxes() {
    return {
        boys: mergeBoysCheckbox,
        men: mergeMenCheckbox,
        girls: mergeGirlsCheckbox
    };
}

function getSelectedMergeCategories() {
    const checkboxes = getMergeCategoryCheckboxes();

    return Object.keys(checkboxes).filter(
        category => checkboxes[category].checked
    );
}

function setMergeCategorySelection(categories) {
    const selected = new Set(categories);
    const checkboxes = getMergeCategoryCheckboxes();

    Object.keys(checkboxes).forEach(category => {
        checkboxes[category].checked = selected.has(category);
    });
}

function readCategoryCustomValues(category) {
    let raw = localStorage.getItem(
        categoryStorageKey("customValues", category)
    );

    if (raw === null && category === "boys") {
        raw = localStorage.getItem(LEGACY_CUSTOM_VALUES_KEY);
    }

    try {
        const parsed = JSON.parse(raw || "{}");

        return parsed && typeof parsed === "object" && !Array.isArray(parsed)
            ? parsed
            : {};
    } catch (error) {
        console.error(
            `Could not read saved ${CATEGORY_LABELS[category]} STR data:`,
            error
        );

        return {};
    }
}

function buildMergedStrData() {
    const categories = getSelectedMergeCategories();
    const rows = [];
    let invalidEntries = 0;

    categories.forEach(category => {
        const savedValues = readCategoryCustomValues(category);

        Object.entries(savedValues).forEach(([productKey, productValues]) => {
            if (!productValues || typeof productValues !== "object") return;

            const quantityText = String(
                productValues[STR_QUANTITY_KEY] ?? ""
            ).trim();

            if (!quantityText) return;

            const quantity = Number(quantityText);
            const separatorIndex = productKey.indexOf("||");

            const barcode = separatorIndex >= 0
                ? productKey.slice(0, separatorIndex).trim()
                : productKey.trim();

            const name = separatorIndex >= 0
                ? productKey.slice(separatorIndex + 2).trim()
                : "";

            if (
                !/^\d+$/.test(quantityText) ||
                !Number.isSafeInteger(quantity) ||
                quantity <= 0 ||
                !barcode
            ) {
                invalidEntries++;
                return;
            }

            rows.push({
                category,
                categoryLabel: CATEGORY_LABELS[category],
                barcode,
                name,
                quantity
            });
        });
    });

    const mergedByBarcode = new Map();

    rows.forEach(row => {
        const current = mergedByBarcode.get(row.barcode) || 0;
        mergedByBarcode.set(row.barcode, current + row.quantity);
    });

    const mergedLines = Array.from(mergedByBarcode.entries()).sort((a, b) =>
        a[0].localeCompare(
            b[0],
            undefined,
            { numeric: true, sensitivity: "base" }
        )
    );

    return {
        categories,
        rows,
        invalidEntries,
        mergedLines
    };
}

/* -------------------------------
   Get latest product catalogues for combined value summary
-------------------------------- */

async function parseCsvFileToProducts(file) {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: results => {
                resolve(convertCsvRowsToProducts(results.data));
            },
            error: error => reject(error)
        });
    });
}

async function getLatestCategoryCatalog(category) {
    if (csvDirectoryHandle) {
        try {
            const permitted = await ensureDirectoryPermission();

            if (permitted) {
                const fileHandle = await findCategoryFileHandle(
                    csvDirectoryHandle,
                    CATEGORY_FILES[category]
                );

                if (fileHandle) {
                    const file = await fileHandle.getFile();
                    const latestProducts = await parseCsvFileToProducts(file);

                    localStorage.setItem(
                        categoryCatalogStorageKey(category),
                        JSON.stringify(latestProducts)
                    );

                    return {
                        products: latestProducts,
                        source: "latest CSV"
                    };
                }
            }
        } catch (error) {
            console.warn(
                `Could not read latest ${CATEGORY_FILES[category]}:`,
                error
            );
        }
    }

    try {
        const cached = JSON.parse(
            localStorage.getItem(categoryCatalogStorageKey(category)) || "[]"
        );

        if (Array.isArray(cached) && cached.length) {
            return {
                products: cached,
                source: "saved catalogue"
            };
        }
    } catch (error) {
        console.warn(
            `Could not read saved ${category} catalogue:`,
            error
        );
    }

    return {
        products: [],
        source: "missing"
    };
}

/* -------------------------------
   Combined STR Value Summary
-------------------------------- */

async function renderMergedValueSummary() {
    const mergeData = buildMergedStrData();

    mergedValueSummaryTableBody.innerHTML = "";

    if (!mergeData.categories.length) {
        mergedValueSummaryTableBody.innerHTML =
            '<tr><td colspan="6">Select at least one category first.</td></tr>';

        mergedValueSummaryMessage.textContent =
            "Select Boys, Men or Girls before creating the combined value summary.";

        return;
    }

    if (!mergeData.rows.length) {
        mergedValueSummaryTableBody.innerHTML =
            '<tr><td colspan="6">No valid saved STR quantities found in the selected categories.</td></tr>';

        mergedValueTotalPieces.textContent = "0";
        mergedValueGrandTotal.textContent = formatCurrency(0);
        mergedValueProductCount.textContent = "0";
        mergedValueTablePieces.textContent = "0";
        mergedValueTableTotal.textContent = formatCurrency(0);

        mergedValueSummaryMessage.textContent =
            "No STR quantities were found for the selected categories.";

        return;
    }

    const catalogResults = await Promise.all(
        mergeData.categories.map(async category => ({
            category,
            ...(await getLatestCategoryCatalog(category))
        }))
    );

    const catalogsByCategory = new Map();
    const catalogSources = [];

    catalogResults.forEach(result => {
        const byBarcode = new Map();

        result.products.forEach(product => {
            const barcode = String(product.barcode ?? "").trim();

            if (barcode && !byBarcode.has(barcode)) {
                byBarcode.set(barcode, product);
            }
        });

        catalogsByCategory.set(result.category, byBarcode);
        catalogSources.push(
            `${CATEGORY_LABELS[result.category]}: ${result.source}`
        );
    });

    let totalPieces = 0;
    let totalValue = 0;
    let valuedProducts = 0;
    let missingPriceCount = 0;

    const pricedRows = mergeData.rows.map(item => {
        const catalog = catalogsByCategory.get(item.category);
        const product = catalog ? catalog.get(item.barcode) : null;

        const hasPrice = product &&
            product.hasDiscountPrice !== false &&
            Number.isFinite(Number(product.discountPrice));

        const price = hasPrice ? Number(product.discountPrice) : null;
        const lineTotal = price === null
            ? null
            : item.quantity * price;

        totalPieces += item.quantity;

        if (lineTotal !== null) {
            totalValue += lineTotal;
            valuedProducts++;
        } else {
            missingPriceCount++;
        }

        return {
            ...item,
            price,
            lineTotal
        };
    }).sort((a, b) => {
        const categoryCompare =
            a.categoryLabel.localeCompare(b.categoryLabel);

        if (categoryCompare !== 0) return categoryCompare;

        return a.barcode.localeCompare(
            b.barcode,
            undefined,
            {
                numeric: true,
                sensitivity: "base"
            }
        );
    });

    pricedRows.forEach(item => {
        const row = document.createElement("tr");

        const cells = [
            item.categoryLabel,
            item.barcode,
            item.name,
            item.quantity.toLocaleString("en-PK"),
            item.price === null
                ? "Price not found"
                : formatCurrency(item.price),
            item.lineTotal === null
                ? "Not included"
                : formatCurrency(item.lineTotal)
        ];

        cells.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (
                value === "Price not found" ||
                value === "Not included"
            ) {
                cell.classList.add("missing-price-cell");
            }

            row.appendChild(cell);
        });

        mergedValueSummaryTableBody.appendChild(row);
    });

    mergedValueTotalPieces.textContent =
        totalPieces.toLocaleString("en-PK");

    mergedValueGrandTotal.textContent =
        formatCurrency(totalValue);

    mergedValueProductCount.textContent =
        valuedProducts.toLocaleString("en-PK");

    mergedValueTablePieces.textContent =
        totalPieces.toLocaleString("en-PK");

    mergedValueTableTotal.textContent =
        formatCurrency(totalValue);

    let message =
        `Combined summary includes ${pricedRows.length} STR product entries from ` +
        `${mergeData.categories.map(category => CATEGORY_LABELS[category]).join(", ")}.`;

    if (missingPriceCount) {
        message +=
            ` ${missingPriceCount} product entries did not have a matching barcode or valid Price After Discount and were excluded from the value total.`;
    }

    if (mergeData.invalidEntries) {
        message +=
            ` ${mergeData.invalidEntries} invalid STR quantities were excluded.`;
    }

    message += ` Price source: ${catalogSources.join("; ")}.`;

    mergedValueSummaryMessage.textContent = message;
}

/* -------------------------------
   Merged STR Preview
-------------------------------- */

function renderMergedStrPreview() {
    const data = buildMergedStrData();

    const totalPieces = data.rows.reduce(
        (sum, row) => sum + row.quantity,
        0
    );

    mergedStrTableBody.innerHTML = "";

    if (!data.categories.length) {
        mergedStrTableBody.innerHTML =
            '<tr><td colspan="4">Select at least one category.</td></tr>';
    } else if (!data.rows.length) {
        mergedStrTableBody.innerHTML =
            '<tr><td colspan="4">No valid saved STR quantities found in the selected categories.</td></tr>';
    } else {
        data.rows.sort((a, b) => {
            const categoryCompare =
                a.categoryLabel.localeCompare(b.categoryLabel);

            if (categoryCompare !== 0) return categoryCompare;

            return a.barcode.localeCompare(
                b.barcode,
                undefined,
                {
                    numeric: true,
                    sensitivity: "base"
                }
            );
        });

        data.rows.forEach(item => {
            const row = document.createElement("tr");

            [
                item.categoryLabel,
                item.barcode,
                item.name,
                item.quantity.toLocaleString("en-PK")
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            mergedStrTableBody.appendChild(row);
        });
    }

    mergedStrTotalPieces.textContent =
        totalPieces.toLocaleString("en-PK");

    mergedStrProductCount.textContent =
        data.rows.length.toLocaleString("en-PK");

    mergedStrBarcodeCount.textContent =
        data.mergedLines.length.toLocaleString("en-PK");

    const selectedNames = data.categories
        .map(category => CATEGORY_LABELS[category])
        .join(", ");

    let message = data.categories.length
        ? `Selected: ${selectedNames}. ${data.rows.length} STR product entries found.`
        : "Select one or more categories to preview their STR quantities.";

    if (data.invalidEntries) {
        message += ` ${data.invalidEntries} invalid entries were excluded.`;
    }

    if (data.rows.length !== data.mergedLines.length) {
        message +=
            " Repeated barcodes will be combined by adding their quantities in the downloaded TXT.";
    }

    mergedStrMessage.textContent = message;

    return data;
}

/* -------------------------------
   STR Merge Buttons
-------------------------------- */

openStrMergeBtn.addEventListener("click", function () {
    setMergeCategorySelection([activeCategory]);

    customizationSection.classList.add("hidden");
    fullPreviewSection.classList.add("hidden");
    filledPreviewSection.classList.add("hidden");
    strSummarySection.classList.add("hidden");
    strMergeSection.classList.remove("hidden");
    mergedValueSummarySection.classList.add("hidden");

    renderMergedStrPreview();

    window.scrollTo(0, 0);
});

selectAllMergeCategoriesBtn.addEventListener("click", function () {
    setMergeCategorySelection(["boys", "men", "girls"]);
    mergedValueSummarySection.classList.add("hidden");
    renderMergedStrPreview();
});

selectActiveMergeCategoryBtn.addEventListener("click", function () {
    setMergeCategorySelection([activeCategory]);
    mergedValueSummarySection.classList.add("hidden");
    renderMergedStrPreview();
});

[
    mergeBoysCheckbox,
    mergeMenCheckbox,
    mergeGirlsCheckbox
].forEach(checkbox => {
    checkbox.addEventListener("change", function () {
        mergedValueSummarySection.classList.add("hidden");
        renderMergedStrPreview();
    });
});

previewMergedStrBtn.addEventListener("click", function () {
    mergedValueSummarySection.classList.add("hidden");
    renderMergedStrPreview();
});

previewMergedValueSummaryBtn.addEventListener("click", async function () {
    mergedValueSummarySection.classList.remove("hidden");

    mergedValueSummaryMessage.textContent =
        "Loading the latest category prices and calculating the combined value...";

    await renderMergedValueSummary();

    mergedValueSummarySection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

refreshMergedValueSummaryBtn.addEventListener("click", async function () {
    mergedValueSummaryMessage.textContent =
        "Refreshing latest prices and STR totals...";

    await renderMergedValueSummary();
});

hideMergedValueSummaryBtn.addEventListener("click", function () {
    mergedValueSummarySection.classList.add("hidden");
});

/* -------------------------------
   Download Merged STR TXT
-------------------------------- */

downloadMergedStrBtn.addEventListener("click", function () {
    const data = renderMergedStrPreview();

    if (!data.categories.length) {
        alert("Select at least one category first.");
        return;
    }

    if (!data.mergedLines.length) {
        alert("No valid STR quantities found in the selected categories.");
        return;
    }

    const lines = data.mergedLines.map(
        ([barcode, quantity]) => `${barcode},${quantity}`
    );

    const blob = new Blob(
        [lines.join("\n")],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const categoryPart = data.categories
        .map(category => CATEGORY_LABELS[category])
        .join("_");

    link.href = url;
    link.download =
        `Merged_STR_${categoryPart.replace(/\s+/g, "_")}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    mergedStrMessage.textContent =
        `Merged STR TXT downloaded: ${data.mergedLines.length} unique barcodes and ` +
        `${data.rows.reduce((sum, row) => sum + row.quantity, 0)} total pieces.`;
});

/* -------------------------------
   Clear STR for Selected Categories
-------------------------------- */

clearSelectedStrBtn.addEventListener("click", function () {
    const categories = getSelectedMergeCategories();

    if (!categories.length) {
        alert("Select at least one category to clear.");
        return;
    }

    const names = categories
        .map(category => CATEGORY_LABELS[category])
        .join(", ");

    const confirmed = confirm(
        `Are you sure you want to clear ALL saved STR quantities for: ${names}?\n\n` +
        "Only STR quantities will be cleared. Custom columns and other saved entries will remain. This cannot be undone."
    );

    if (!confirmed) return;

    let clearedCount = 0;

    categories.forEach(category => {
        const savedValues = readCategoryCustomValues(category);

        Object.values(savedValues).forEach(productValues => {
            if (
                productValues &&
                typeof productValues === "object" &&
                Object.prototype.hasOwnProperty.call(
                    productValues,
                    STR_QUANTITY_KEY
                )
            ) {
                delete productValues[STR_QUANTITY_KEY];
                clearedCount++;
            }
        });

        localStorage.setItem(
            categoryStorageKey("customValues", category),
            JSON.stringify(savedValues)
        );
    });

    if (categories.includes(activeCategory)) {
        customValues = readCategoryCustomValues(activeCategory);
        buildFullPreview();

        if (!strSummarySection.classList.contains("hidden")) {
            buildStrSummary();
        }
    }

    renderMergedStrPreview();

    if (!mergedValueSummarySection.classList.contains("hidden")) {
        renderMergedValueSummary();
    }

    mergedStrMessage.textContent =
        `Cleared STR quantities from ${clearedCount} saved product entries in: ${names}. Other saved custom-column values were kept.`;
});

backFromStrMergeBtn.addEventListener("click", function () {
    strMergeSection.classList.add("hidden");
    mergedValueSummarySection.classList.add("hidden");
    customizationSection.classList.remove("hidden");
    fullPreviewSection.classList.remove("hidden");

    window.scrollTo(0, 0);
});

/* -------------------------------
   Print
-------------------------------- */

function printTarget(target) {
    document.body.dataset.printTarget = target;

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            window.print();
        });
    });
}

printFullSheetBtn.addEventListener("click", function () {
    if (!products.length) {
        alert("Import products first.");
        return;
    }

    buildFullPreview();
    printTarget("all");
});

printFilledBtn.addEventListener("click", function () {
    buildFilledPreview();

    if (!filledPagesContainer.querySelector(".print-page")) {
        alert("No saved entries to print.");
        return;
    }

    printTarget("filled");
});

window.addEventListener("afterprint", function () {
    delete document.body.dataset.printTarget;
});

/* -------------------------------
   PDF Export
-------------------------------- */

async function exportPagesToPDF(container, filename) {
    if (
        typeof html2canvas === "undefined" ||
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {
        alert(
            "PDF libraries could not load. Check your internet connection and reload the page."
        );
        return;
    }

    const pages = container.querySelectorAll(".print-page");

    if (!pages.length) {
        alert("No pages available to export.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    for (let index = 0; index < pages.length; index++) {
        const canvas = await html2canvas(pages[index], {
            scale: 2,
            backgroundColor: "#ffffff",
            useCORS: true
        });

        const image = canvas.toDataURL("image/jpeg", 0.95);

        if (index > 0) {
            pdf.addPage();
        }

        pdf.addImage(image, "JPEG", 0, 0, 210, 297);
    }

    pdf.save(filename);
}

createPdfBtn.addEventListener("click", async function () {
    if (!products.length) {
        alert("Import products first.");
        return;
    }

    buildFullPreview();

    await exportPagesToPDF(
        printPagesContainer,
        "11_Degree_Full_Product_Sheet.pdf"
    );
});

createFilledPdfBtn.addEventListener("click", async function () {
    buildFilledPreview();

    await exportPagesToPDF(
        filledPagesContainer,
        "11_Degree_Saved_Entries.pdf"
    );
});

/* -------------------------------
   Initialization
-------------------------------- */

initializeFolderConnection();
