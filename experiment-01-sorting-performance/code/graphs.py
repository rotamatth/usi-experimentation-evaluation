import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
import os

# Load RawDataQ1 into a DataFrame
raw_data_q1_path = "RawDataQ1.txt"

# Load RawDataQ1
raw_data_q1 = pd.read_csv(raw_data_q1_path, sep="|", skipinitialspace=True, names=[
    "Algorithm", "InputSize", "Min", "Q1", "Median", "Q3", "Max"
], skiprows=1)

# Ensure correct data types
raw_data_q1["InputSize"] = raw_data_q1["InputSize"].astype(int)
raw_data_q1[["Min", "Q1", "Median", "Q3", "Max"]] = raw_data_q1[["Min", "Q1", "Median", "Q3", "Max"]].astype(float)

# Create output directory for graphs
output_dir = "Graphs"
os.makedirs(output_dir, exist_ok=True)

# Generate graphs for each input size
input_sizes = sorted(raw_data_q1["InputSize"].unique())

for size in input_sizes:
    # Filter data for the current input size
    raw_data_q1_size = raw_data_q1[raw_data_q1["InputSize"] == size]

    if raw_data_q1_size.empty:
        print(f"No data available for Input Size {size}")
        continue

    # Create a subdirectory for this size
    size_dir = os.path.join(output_dir, f"Size_{size}")
    os.makedirs(size_dir, exist_ok=True)

    # Prepare data for plots
    data = []
    labels = []
    colors = ['skyblue', 'lightgreen', 'salmon', 'orange']  # Colors for algorithms

    for algo in raw_data_q1_size["Algorithm"].unique():
        algo_data = raw_data_q1_size[raw_data_q1_size["Algorithm"] == algo]
        if algo_data.empty:
            print(f"No data for {algo} at Input Size {size}")
            continue

        # Extract statistics for the plots
        min_val = algo_data["Min"].values[0]
        q1 = algo_data["Q1"].values[0]
        median = algo_data["Median"].values[0]
        q3 = algo_data["Q3"].values[0]
        max_val = algo_data["Max"].values[0]

        # Add data for boxplot
        data.append([min_val, q1, median, q3, max_val])
        labels.append(algo)

    if not data:
        print(f"No valid data to plot for Input Size {size}")
        continue

    # Create a single boxplot for all algorithms at this input size
    plt.figure(figsize=(10, 6))
    bplot = plt.boxplot(data, vert=True, patch_artist=True, labels=labels)

    for patch, color in zip(bplot['boxes'], colors):
        patch.set_facecolor(color)

    plt.title(f"Execution Time Comparison (Input Size {size}) - Box Plot")
    plt.ylabel("Execution Time (s)")
    plt.xlabel("Algorithms")
    plt.grid(True)
    plt.tight_layout()
    plt.savefig(os.path.join(size_dir, f"BoxPlot_Size_{size}.png"))
    plt.close()

# Create scatter plot with input size on the X-axis and execution time on the Y-axis for each algorithm
plt.figure(figsize=(10, 6))
for algo in raw_data_q1["Algorithm"].unique():
    algo_data = raw_data_q1[raw_data_q1["Algorithm"] == algo]
    if algo_data.empty:
        print(f"No data for {algo}")
        continue

    # Plot median execution time vs input size
    plt.plot(algo_data["InputSize"], algo_data["Median"], marker='o', label=algo)

plt.title("Execution Time Comparison (Input Size vs Execution Time) - Scatter Plot")
plt.xlabel("Input Size")
plt.ylabel("Execution Time (s)")
plt.legend()
plt.grid(True)
plt.tight_layout()
plt.savefig(os.path.join(output_dir, "ScatterPlot_InputSize_vs_ExecutionTime.png"))
plt.close()

# Generate ECDF overlays for each input size
for size in input_sizes:
    # Filter data for the current input size
    raw_data_q1_size = raw_data_q1[raw_data_q1["InputSize"] == size]

    if raw_data_q1_size.empty:
        print(f"No data available for Input Size {size}")
        continue

    # Initialize the plot
    plt.figure(figsize=(10, 6))
    
    for algo in raw_data_q1_size["Algorithm"].unique():
        algo_data = raw_data_q1_size[raw_data_q1_size["Algorithm"] == algo]
        if algo_data.empty:
            print(f"No data for {algo} at Input Size {size}")
            continue

        # Combine all statistics into a single array for ECDF
        execution_times = algo_data[["Min", "Q1", "Median", "Q3", "Max"]].values.flatten()
        execution_times = np.sort(execution_times)

        # Calculate ECDF
        cumulative_probs = np.arange(1, len(execution_times) + 1) / len(execution_times)

        # Plot ECDF for this algorithm
        plt.plot(execution_times, cumulative_probs, marker='o', linestyle='-', label=algo)

    # Finalize the plot
    plt.title(f"ECDF Comparison by Algorithm (Input Size: {size})")
    plt.xlabel("Execution Time (s)")
    plt.ylabel("Cumulative Probability")
    plt.legend()
    plt.grid(True)
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"ECDF_InputSize_{size}.png"))
    plt.close()

# Calculate a common maximum relative frequency for Y-axis
max_relative_frequency = 0

for algo in raw_data_q1["Algorithm"].unique():
    algo_data = raw_data_q1[raw_data_q1["Algorithm"] == algo]
    if algo_data.empty:
        print(f"No data for {algo}")
        continue

    # Combine all execution times for histogram
    execution_times = algo_data[["Min", "Q1", "Median", "Q3", "Max"]].values.flatten()

    # Calculate histogram without plotting
    _, bins = np.histogram(execution_times, bins=10, density=True)
    heights, _ = np.histogram(execution_times, bins=bins, density=True)

    # Update max_relative_frequency if the current histogram has higher frequency
    max_relative_frequency = max(max_relative_frequency, max(heights))

# Generate normalized histograms for each algorithm
for algo in raw_data_q1["Algorithm"].unique():
    algo_data = raw_data_q1[raw_data_q1["Algorithm"] == algo]
    if algo_data.empty:
        print(f"No data for {algo}")
        continue

    # Combine all execution times for histogram
    execution_times = algo_data[["Min", "Q1", "Median", "Q3", "Max"]].values.flatten()

    # Create normalized histogram
    plt.figure(figsize=(10, 6))
    plt.hist(execution_times, bins=10, color='skyblue', edgecolor='black', alpha=0.7, density=True)
    plt.ylim(0, max_relative_frequency)  # Standardize the Y-axis across all histograms
    plt.title(f"Normalized Execution Time Distribution - {algo}")
    plt.xlabel("Execution Time (s)")
    plt.ylabel("Relative Frequency")
    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, f"Histogram_{algo}_Normalized.png"))
    plt.close()

print(f"All graphs saved to {output_dir}/")
