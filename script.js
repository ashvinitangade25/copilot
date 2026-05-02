// ============================================================================
// BUCKS2BAR - Income & Expense Tracker
// ============================================================================

// Months array for reference
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const STORAGE_KEY = "bucks2bar_data";

// Chart instance (global variable for re-rendering)
let chartInstance = null;

// Dummy data for initial load
const DUMMY_DATA = {
  January: { income: 5000, expense: 3200 },
  February: { income: 5500, expense: 3100 },
  March: { income: 6200, expense: 3500 },
  April: { income: 5800, expense: 3300 },
  May: { income: 6500, expense: 3400 },
  June: { income: 7000, expense: 3800 },
  July: { income: 6800, expense: 3600 },
  August: { income: 7200, expense: 3900 },
  September: { income: 6300, expense: 3400 },
  October: { income: 6900, expense: 3700 },
  November: { income: 7100, expense: 3800 },
  December: { income: 8000, expense: 4200 },
};

// ============================================================================
// DATA MANAGEMENT
// ============================================================================

/**
 * Initialize data structure
 */
function initializeData() {
  const data = {};
  MONTHS.forEach((month) => {
    data[month] = { income: 0, expense: 0 };
  });
  return data;
}

/**
 * Get all current data from input fields
 */
function getDataFromInputs() {
  const data = initializeData();
  const inputs = document.querySelectorAll(
    "table input[data-month][data-type]",
  );

  inputs.forEach((input) => {
    const month = input.dataset.month;
    const type = input.dataset.type;
    const value = parseFloat(input.value) || 0;

    if (data[month]) {
      data[month][type] = value;
    }
  });

  return data;
}

/**
 * Save data to localStorage
 */
function saveToLocalStorage() {
  const data = getDataFromInputs();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  console.log("Data saved to localStorage");
  showNotification("✅ Data saved successfully!", "success");
}

/**
 * Load data from localStorage and populate inputs
 */
function loadFromLocalStorage() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData) {
    try {
      const data = JSON.parse(savedData);
      MONTHS.forEach((month) => {
        if (data[month]) {
          const incomeInput = document.querySelector(
            `input[data-month="${month}"][data-type="income"]`,
          );
          const expenseInput = document.querySelector(
            `input[data-month="${month}"][data-type="expense"]`,
          );

          if (incomeInput) incomeInput.value = data[month].income || "";
          if (expenseInput) expenseInput.value = data[month].expense || "";
        }
      });
      console.log("Data loaded from localStorage");
    } catch (error) {
      console.error("Error loading data from localStorage:", error);
    }
  } else {
    // Load dummy data if no saved data exists
    loadDummyData();
  }
}

/**
 * Load dummy data into inputs
 */
function loadDummyData() {
  MONTHS.forEach((month) => {
    const incomeInput = document.querySelector(
      `input[data-month="${month}"][data-type="income"]`,
    );
    const expenseInput = document.querySelector(
      `input[data-month="${month}"][data-type="expense"]`,
    );

    if (incomeInput && DUMMY_DATA[month]) {
      incomeInput.value = DUMMY_DATA[month].income;
    }
    if (expenseInput && DUMMY_DATA[month]) {
      expenseInput.value = DUMMY_DATA[month].expense;
    }
  });
  console.log("Dummy data loaded");
}

/**
 * Clear all data from inputs and localStorage
 */
function clearAllData() {
  if (
    confirm("Are you sure you want to clear all data? This cannot be undone.")
  ) {
    const inputs = document.querySelectorAll(
      "table input[data-month][data-type]",
    );
    inputs.forEach((input) => {
      input.value = "";
    });
    localStorage.removeItem(STORAGE_KEY);
    console.log("All data cleared");
    showNotification("🗑️ All data cleared!", "warning");
    updateChart();
    updateSummary();
  }
}

// ============================================================================
// CALCULATIONS
// ============================================================================

/**
 * Calculate YTD (Year-to-date) totals
 */
function calculateYTD() {
  const data = getDataFromInputs();
  let totalIncome = 0;
  let totalExpense = 0;

  MONTHS.forEach((month) => {
    totalIncome += data[month].income;
    totalExpense += data[month].expense;
  });

  return {
    income: totalIncome,
    expense: totalExpense,
    net: totalIncome - totalExpense,
  };
}

/**
 * Calculate monthly totals (income - expense for each month)
 */
function calculateMonthlyTotals() {
  const data = getDataFromInputs();
  const totals = {};

  MONTHS.forEach((month) => {
    totals[month] = data[month].income - data[month].expense;
  });

  return totals;
}

// ============================================================================
// CHART RENDERING
// ============================================================================

/**
 * Update the chart with current data
 */
function updateChart() {
  const ctx = document.getElementById("incomeExpenseChart");

  // Exit if canvas element doesn't exist
  if (!ctx) {
    console.warn(
      "Canvas element 'incomeExpenseChart' not found. Skipping chart update.",
    );
    return;
  }

  const data = getDataFromInputs();

  const incomeData = MONTHS.map((month) => data[month].income);
  const expenseData = MONTHS.map((month) => data[month].expense);

  // Destroy existing chart if it exists
  if (chartInstance) {
    chartInstance.destroy();
  }

  try {
    // Create new chart
    chartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: MONTHS,
        datasets: [
          {
            label: "Income",
            data: incomeData,
            backgroundColor: "#28a745",
            borderColor: "#1e7e34",
            borderWidth: 1,
          },
          {
            label: "Expense",
            data: expenseData,
            backgroundColor: "#dc3545",
            borderColor: "#bd2130",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: {
              usePointStyle: true,
              padding: 15,
              font: {
                size: 14,
                weight: "bold",
              },
            },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                return (
                  context.dataset.label + ": $" + context.parsed.y.toFixed(2)
                );
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function (value) {
                return "$" + value.toFixed(0);
              },
            },
          },
        },
      },
    });
    console.log("Chart updated successfully");
  } catch (error) {
    console.error("Error creating chart:", error);
  }
}

/**
 * Update summary statistics
 */
function updateSummary() {
  const ytd = calculateYTD();
  const monthlyTotals = calculateMonthlyTotals();

  // Update YTD values
  document.getElementById("ytd-income").textContent =
    "$" + ytd.income.toFixed(2);
  document.getElementById("ytd-expense").textContent =
    "$" + ytd.expense.toFixed(2);
  document.getElementById("ytd-net").textContent = "$" + ytd.net.toFixed(2);

  // Update net income card color based on positive/negative
  const netCard = document.getElementById("net-card");
  netCard.classList.remove("positive", "negative");
  if (ytd.net >= 0) {
    netCard.classList.add("positive");
  } else {
    netCard.classList.add("negative");
  }

  // Update net values in the table
  MONTHS.forEach((month) => {
    const netValueElement = document.querySelector(
      `.net-value[data-month="${month}"]`,
    );
    if (netValueElement) {
      const netValue = monthlyTotals[month];
      netValueElement.textContent = "$" + netValue.toFixed(2);
      // Color code: green for positive, red for negative
      netValueElement.style.fontWeight = "bold";
      netValueElement.style.color = netValue >= 0 ? "#28a745" : "#dc3545";
    }
  });
}

// ============================================================================
// CSV EXPORT
// ============================================================================

/**
 * Export data to CSV file
 */
function exportToCSV() {
  const data = getDataFromInputs();
  const monthlyTotals = calculateMonthlyTotals();

  let csvContent = "Month,Income,Expense,Net\n";

  MONTHS.forEach((month) => {
    const income = data[month].income.toFixed(2);
    const expense = data[month].expense.toFixed(2);
    const net = monthlyTotals[month].toFixed(2);
    csvContent += `${month},${income},${expense},${net}\n`;
  });

  // Add totals row
  const ytd = calculateYTD();
  csvContent += `TOTAL,${ytd.income.toFixed(2)},${ytd.expense.toFixed(2)},${ytd.net.toFixed(2)}`;

  // Create blob and download
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Bucks2Bar_${new Date().toISOString().split("T")[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);

  console.log("CSV exported");
  showNotification("📥 Data exported to CSV!", "success");
}

// ============================================================================
// UI UTILITIES
// ============================================================================

/**
 * Show notification message
 */
function showNotification(message, type = "info") {
  // Create alert element
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type === "success" ? "success" : type === "warning" ? "warning" : "info"} alert-dismissible fade show`;
  alertDiv.setAttribute("role", "alert");
  alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

  // Insert at top of container
  const container = document.querySelector(".container-main");
  container.insertBefore(alertDiv, container.firstChild);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    alertDiv.remove();
  }, 3000);
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
  // Input change listener for real-time updates
  const inputs = document.querySelectorAll(
    "table input[data-month][data-type]",
  );
  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      updateChart();
      updateSummary();
    });
  });

  // Button listeners
  document
    .getElementById("save-btn")
    .addEventListener("click", saveToLocalStorage);
  document.getElementById("clear-btn").addEventListener("click", clearAllData);
  document.getElementById("export-btn").addEventListener("click", exportToCSV);

  // Chart tab listener for re-rendering when switching tabs
  document.getElementById("chart-tab").addEventListener("shown.bs.tab", () => {
    if (chartInstance) {
      setTimeout(() => chartInstance.resize(), 100);
    }
  });
}

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Wait for Chart.js library and canvas element to be loaded
 */
function waitForChart() {
  if (typeof Chart === "undefined") {
    console.log("Waiting for Chart.js library...");
    setTimeout(waitForChart, 100);
  } else if (!document.getElementById("incomeExpenseChart")) {
    console.log("Waiting for canvas element...");
    setTimeout(waitForChart, 100);
  } else {
    console.log("Chart.js and canvas element ready, initializing app...");
    initializeApp();
  }
}

/**
 * Initialize the application
 */
function initializeApp() {
  console.log("Initializing Bucks2Bar...");

  // Load saved data
  loadFromLocalStorage();

  // Initialize event listeners
  initializeEventListeners();

  // Render initial chart with a small delay to ensure DOM is ready
  setTimeout(() => {
    updateChart();
    updateSummary();
    console.log("Bucks2Bar initialized successfully");
  }, 100);
}

// Run initialization when DOM is ready
window.addEventListener("DOMContentLoaded", waitForChart);
