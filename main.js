const balanceElement = document.getElementById("balance");
const amountInput = document.getElementById("amount");
const depositBtn = document.getElementById("deposit-btn");
const withdrawBtn = document.getElementById("withdraw-btn");
const transactionHistory = document.getElementById("transaction-history");
const currentDateElement = document.getElementById("current-date");
const errorModal = document.getElementById("error-modal");
const errorMessage = document.getElementById("error-message");
const closeModel = document.getElementsByClassName("close")[0];

let balance = 0;
const transactions = [];
let chart;

// Create the chart for balance history
function initChart() {
  const ctx = document.getElementById("balance-chart").getContext("2d");

  chart = new Chart(ctx, {
    type: "line", // Line chart
    data: {
      labels: [], // Label for x-axis (can be dynamically populated)
      datasets: [
        {
          label: "Balance",
          data: [], // Data for y-axis (to be dynamically populated)
          borderColor: "#4A90E2", // Line color (blue)
          backgroundColor: "rgba(74, 144, 226, 0.2)", // Light blue fill
          tension: 0.4, // Smooth curve for the line
          fill: true, // Area under the line is filled
          borderWidth: 3, // Line thickness
          pointBackgroundColor: "#4A90E2", // Blue color for points
          pointBorderColor: "#ffffff", // White border around points for contrast
          pointRadius: 4, // Point size
          pointHoverRadius: 6, // Larger point size on hover
        },
      ],
    },
    options: {
      responsive: true, // Responsive behavior
      maintainAspectRatio: false, // Maintains the aspect ratio on resizing
      scales: {
        y: {
          beginAtZero: true, // Start the y-axis at zero
          grid: {
            color: "rgba(255, 255, 255, 0.1)", // Lighter grid lines
            lineWidth: 1, // Slightly thinner grid lines for a cleaner look
          },
          ticks: {
            color: "#B0B0B0", // Tick marks color
            font: {
              size: 12, // Font size of ticks
              family: "Arial, sans-serif", // Font family for ticks
            },
          },
        },
        x: {
          grid: {
            display: false, // Hides the grid lines on x-axis
          },
          ticks: {
            color: "#B0B0B0", // Tick marks color for x-axis
            maxRotation: 0, // Prevents rotation of labels on x-axis
            maxTicksLimit: 5, // Limits number of ticks on x-axis for better legibility
            font: {
              size: 12, // Font size for ticks
              family: "Arial, sans-serif", // Font family for x-axis
            },
          },
        },
      },
      plugins: {
        legend: {
          display: false, // Hides the legend to save space
        },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: "rgba(30, 30, 30, 0.8)", // Darker background for tooltips
          titleColor: "#FFFFFF", // White title text in tooltip
          bodyColor: "#FFFFFF", // White body text in tooltip
          borderColor: "#4A90E2", // Blue border for tooltips
          borderWidth: 1, // Border width around tooltips
          padding: 10, // Padding inside the tooltip
          caretSize: 6, // Size of the caret (the small triangle)
          cornerRadius: 6, // Rounded corners for the tooltip box
        },
        // Optionally, you can add more plugins like chartjs-plugin-datalabels if you want labels on data points.
      },
      hover: {
        mode: "nearest",
        intersect: true,
        animationDuration: 400, // Duration for hover animations
      },
    },
  });
}

// Update the chart with new data
function updateChart() {
  // Create labels (T1, T2, etc.) for each transaction
  chart.data.labels = transactions.map((_, index) => `T${index + 1}`);

  // Calculate running balance for each point
  let runningBalance = 0;
  chart.data.datasets[0].data = transactions.map((transaction) => {
    // Add amount for deposits, subtract for withdrawals
    runningBalance +=
      transaction.type === "deposit" ? transaction.amount : -transaction.amount;
    return runningBalance;
  });

  // Update the chart
  chart.update();
}

function updateTransactionHistory() {
  // Clear the current list
  transactionHistory.innerHTML = "";

  // Loop through transactions in reverse order (newest first)
  transactions
    .slice()
    .reverse()
    .forEach((transaction, index) => {
      // Create a new transaction element
      const transactionElement = document.createElement("div");
      transactionElement.classList.add("transaction", transaction.type);

      // Set icon based on transaction type
      const iconContent = transaction.type === "deposit" ? "↑" : "↓";

      // Fill in the transaction details
      transactionElement.innerHTML = `
                        <div class="transaction-icon">${iconContent}</div>
                        <div class="transaction-info">
                            <span class="transaction-type">${
                              transaction.type
                            }</span>
                            <span class="transaction-date">
                                      ${
                                        transaction.date
                                          .toISOString()
                                          .split("T")[0]
                                      }
                                        </span>
                        </div>
                        <span class="transaction-amount">
                                            $${transaction.amount.toFixed(
                                              2
                                            )}</span>
                    `;

      // Add animation to make it fade in
      transactionElement.style.animation = `fadeIn 0.3s ease-out ${
        index * 0.05
      }s both`;
      transactionHistory.appendChild(transactionElement);
    });
}

currentDateElement.textContent = new Date().toLocaleDateString("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

function updateBalance() {
  balanceElement.textContent = `$${balance.toFixed(2)}`;
}

function addTransaction(type, amount) {
  const transaction = {
    type, // deposit or withdraw
    amount,
    date: new Date(), // current date and time
  };

  transactions.push(transaction);

  updateTransactionHistory();
  updateChart();

  transactionHistory.scrollTop = 0;
}

function handleTransaction(type) {
  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    showError(`please enter a valid positive number`);
    return;
  }

  if (type === "withdraw" && amount > balance) {
    showError(`amout is bigger than balance you can't withdraw `);
    return;
  }

  if (type === "deposit") {
    balance = balance + amount; // Add for deposits
  } else {
    balance = balance - amount; // Subtract for withdrawals
  }

  addTransaction(type, amount);

  updateBalance();

  amountInput.value = "";
}

depositBtn.addEventListener("click", () => handleTransaction("deposit"));
withdrawBtn.addEventListener("click", () => handleTransaction("withdraw"));

amountInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleTransaction("deposit");
  }
});

function showError(message) {
  errorMessage.textContent = message;
  errorModal.style.display = "block";
  errorModal.classList.add("show");
}

function hideError() {
  errorModal.classList.remove("show");
  setTimeout(() => {
    errorModal.style.display = "none";
  });
}

closeModel.addEventListener("click", hideError);
document.getElementById("dismiss-btn").addEventListener("click", hideError);

window.onclick = function (event) {
  if (event.target == errorModal) {
    hideError();
  }
};

initChart();
