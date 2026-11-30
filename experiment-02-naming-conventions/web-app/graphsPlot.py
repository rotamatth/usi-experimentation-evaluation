import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from scipy.stats import shapiro, ttest_ind, ttest_rel, probplot, mannwhitneyu
import os
from datetime import datetime
from matplotlib.lines import Line2D

# ===========================
# STEP 1: SET GLOBAL SETTINGS
# ===========================
sns.set(style="whitegrid")  # Clean grid style
plt.rcParams.update({
    'figure.figsize': (10, 6),     # Default figure size
    'font.size': 12,               # Font size for labels, titles, etc.
    'axes.titlesize': 14,          # Title font size
    'axes.labelsize': 12,          # Label font size
    'xtick.labelsize': 10,         # X-axis tick label size
    'ytick.labelsize': 10,         # Y-axis tick label size
    'legend.fontsize': 10,         # Legend font size
    'figure.autolayout': True,     # Automatically adjust layout
    'lines.linewidth': 2,          # Line width
    'axes.grid': True,             # Enable grid
    'grid.alpha': 0.6,             # Grid transparency
    'grid.linestyle': '--',        # Dashed grid lines
    'axes.edgecolor': 'gray',      # Axis border color
    'axes.linewidth': 1            # Axis border thickness
})

# ===========================
# STEP 2: SET SAVE DIRECTORY
# ===========================
output_dir = "visual_results"
os.makedirs(output_dir, exist_ok=True)

def get_timestamped_filename(base_name):
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return f"{base_name}_{timestamp}.png"

# =====================
# STEP 3: LOAD THE DATA
# =====================
data = pd.read_csv('results.csv')
task_cols = [f"Task{i}Time" for i in range(1, 17)]
for col in task_cols:
    data[col] = pd.to_numeric(data[col], errors='coerce')

# ====================================
# STEP 4: SEPARATE DATA BY TASK ORDER
# ====================================
taskOrder1_data = data[data['TaskOrder'] == 'taskOrder1']
taskOrder2_data = data[data['TaskOrder'] == 'taskOrder2']

# =================================================
# STEP 5: DEFINE WHICH TASKS ARE CAMEL OR KEBAB
# =================================================
camel_t1_tasks = [f"Task{i}Time" for i in range(2, 17, 2)]
camel_t2_tasks = [f"Task{i}Time" for i in range(1, 17, 2)]

camel_times_order1 = taskOrder1_data[camel_t1_tasks].melt(value_name='Time')['Time']
camel_times_order2 = taskOrder2_data[camel_t2_tasks].melt(value_name='Time')['Time']
camel_times = pd.concat([camel_times_order1, camel_times_order2], ignore_index=True).dropna()

kebab_t1_tasks = [f"Task{i}Time" for i in range(1, 17, 2)]
kebab_t2_tasks = [f"Task{i}Time" for i in range(2, 17, 2)]

kebab_times_order1 = taskOrder1_data[kebab_t1_tasks].melt(value_name='Time')['Time']
kebab_times_order2 = taskOrder2_data[kebab_t2_tasks].melt(value_name='Time')['Time']
kebab_times = pd.concat([kebab_times_order1, kebab_times_order2], ignore_index=True).dropna()

# ===============================================
# STEP 6: COMPUTE DESCRIPTIVE STATISTICS
# ===============================================
def compute_stats(series):
    q1 = series.quantile(0.25)
    q2 = series.quantile(0.50)
    q3 = series.quantile(0.75)
    minimum = series.min()
    maximum = series.max()
    mean = series.mean()
    std = series.std(ddof=1)
    return {
        "Minimum": minimum,
        "Q1": q1,
        "Median (Q2)": q2,
        "Q3": q3,
        "Maximum": maximum,
        "Mean": mean,
        "Standard Deviation": std
    }

def mean_absolute_deviation(series):
    return np.mean(np.abs(series - series.mean()))

camel_stats = compute_stats(camel_times)
kebab_stats = compute_stats(kebab_times)
camel_mad = mean_absolute_deviation(camel_times)
kebab_mad = mean_absolute_deviation(kebab_times)

camel_mean = camel_stats["Mean"]  # Explicitly extract
kebab_mean = kebab_stats["Mean"]  # Explicitly extract

print("=== Camel Tasks Statistics ===")
for k, v in camel_stats.items():
    print(f"{k}: {v:.2f}")
print(f"Mean Absolute Deviation: {camel_mad:.2f}")

print("\n=== Kebab Tasks Statistics ===")
for k, v in kebab_stats.items():
    print(f"{k}: {v:.2f}")
print(f"Mean Absolute Deviation: {kebab_mad:.2f}")

# =====================================
# STEP 7: NORMALITY TEST (Shapiro-Wilk)
# =====================================
shapiro_camel_stat, shapiro_camel_p = shapiro(camel_times)
shapiro_kebab_stat, shapiro_kebab_p = shapiro(kebab_times)
print("\n=== Normality Test (Shapiro-Wilk) ===")
print(f"Camel: Stat={shapiro_camel_stat}, p={shapiro_camel_p}")
print(f"Kebab: Stat={shapiro_kebab_stat}, p={shapiro_kebab_p}")

# =========================
# STEP 8: T-TEST
# =========================
t_stat, p_val = ttest_rel(camel_times, kebab_times)
differences = camel_times - kebab_times
mean_diff = differences.mean()
std_diff = differences.std(ddof=1)
z_score = mean_diff / (std_diff / np.sqrt(len(differences)))

print("\n=== T-Test (Paired) ===")
print(f"t-statistic: {t_stat:.2f}, p-value: {p_val:.4f}")
print(f"z-score: {z_score:.2f}")

# Participant Information
print("\n=== Participant Information ===")
gender_counts = data["Gender"].value_counts()
print("Gender Distribution:")
for gender, count in gender_counts.items():
    print(f"{gender}: {count}")

age_min = data["Age"].min()
age_max = data["Age"].max()
age_mean = data["Age"].mean()
print(f"Age Range: {age_min}-{age_max}")
print(f"Mean Age: {age_mean:.2f}")

dyslexia_counts = data["Dyslexia"].value_counts()
total_participants = len(data)
print("\nDyslexia Proportion:")
for status, count in dyslexia_counts.items():
    proportion = (count / total_participants) * 100
    print(f"{status}: {count} participants ({proportion:.2f}%)")

print("\nAdditional Metrics:")
print(f"Absolute Standard Deviation (Camel): {camel_mad:.2f}")
print(f"Absolute Standard Deviation (Kebab): {kebab_mad:.2f}")

# =========================
# STEP 9: MSE COMPUTATION
# =========================
mse_camel = np.mean((camel_times - camel_mean) ** 2)
mse_kebab = np.mean((kebab_times - kebab_mean) ** 2)
print("\n=== Mean Squared Error (MSE) ===")
print(f"MSE (Camel): {mse_camel:.2f}")
print(f"MSE (Kebab): {mse_kebab:.2f}")

# =======================================================
# STEP 10: VISUAL REPRESENTATIONS (WITH SAVING)
# =======================================================

# =======================================================
# Histograms
# =======================================================
plt.figure()
sns.histplot(camel_times, kde=True, color='skyblue')
plt.axvline(camel_stats["Median (Q2)"], color='red', linestyle='--', linewidth=2, label=f"Median: {camel_stats['Median (Q2)']:.2f}")
plt.title("Distribution of CamelCase Task Times")
plt.xlabel("Task Completion Time (seconds)")
plt.ylabel("Frequency")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(output_dir, get_timestamped_filename("histogram_camel")))
plt.close()

plt.figure()
sns.histplot(kebab_times, kde=True, color='lightgreen')
plt.axvline(kebab_stats["Median (Q2)"], color='red', linestyle='--', linewidth=2, label=f"Median: {kebab_stats['Median (Q2)']:.2f}")
plt.title("Distribution of Kebab-case Task Times")
plt.xlabel("Task Completion Time (seconds)")
plt.ylabel("Frequency")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(output_dir, get_timestamped_filename("histogram_kebab")))
plt.close()

# =======================================================
# Violin Plots
# =======================================================
plt.figure()
sns.violinplot(y=camel_times, color='skyblue')
plt.title("Violin Plot for CamelCase Task Times")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, get_timestamped_filename("violin_camel")))
plt.close()

plt.figure()
sns.violinplot(y=kebab_times, color='lightgreen')
plt.title("Violin Plot for Kebab-case Task Times")
plt.tight_layout()
plt.savefig(os.path.join(output_dir, get_timestamped_filename("violin_kebab")))
plt.close()

# =======================================================
# Boxplot
# =======================================================
plt.figure()
data_boxplot = pd.DataFrame({
    "Task Completion Time (seconds)": pd.concat([camel_times, kebab_times]),
    "Naming Convention": ["CamelCase"] * len(camel_times) + ["Kebab-case"] * len(kebab_times)
})
sns.boxplot(x="Naming Convention", y="Task Completion Time (seconds)", data=data_boxplot, palette=["skyblue", "lightgreen"], showfliers=False)


# =======================================================
# Add outliers in red
# =======================================================
camel_outliers = camel_times[camel_times > (camel_times.quantile(0.75) + 1.5 * (camel_times.quantile(0.75) - camel_times.quantile(0.25)))]
kebab_outliers = kebab_times[kebab_times > (kebab_times.quantile(0.75) + 1.5 * (kebab_times.quantile(0.75) - kebab_times.quantile(0.25)))]

plt.scatter([0] * len(camel_outliers), camel_outliers, color='red', zorder=3, label='Outliers')
plt.scatter([1] * len(kebab_outliers), kebab_outliers, color='red', zorder=3)

plt.title("Comparison of Task Completion Times (Outliers Highlighted)")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(output_dir, get_timestamped_filename("boxplot_comparison")))
plt.close()

print("\nAll computations and plots are done. Visual results saved in 'visual_results' folder.")

# =======================================================
# STEP 11: ACCURACY VS COMPLETION TIME WITH TRENDS
# =======================================================
# Ensure all column names are stripped and normalized
data.columns = data.columns.str.strip().str.replace(' ', '').str.replace(r'\W', '', regex=True)

# Analyze total incorrect answers vs. task completion time
if 'TotalIncorrectAnswers' in data.columns and 'TotalTimeAllTasks' in data.columns:
    plt.figure(figsize=(10, 6))
    
    # Add trend lines with lmplot for better visual correlation
    sns.lmplot(
        data=data, 
        x='TotalIncorrectAnswers', 
        y='TotalTimeAllTasks', 
        hue='TaskOrder', 
        palette='Set1', 
        ci=None,  # Remove confidence intervals for a cleaner look
        scatter_kws={"s": 80},  # Adjust marker size
        line_kws={"linewidth": 2}  # Adjust line width
    )
    
    plt.title("Accuracy vs Task Completion Time with Trend Lines")
    plt.xlabel("Total Incorrect Answers")
    plt.ylabel("Total Task Completion Time (seconds)")
    plt.tight_layout()
    plt.show()
else:
    print("Error: Columns 'TotalIncorrectAnswers' or 'TotalTimeAllTasks' are missing in the dataset.")
    print("Please check the data source or file.")

# =======================================================
# STEP 12: DETAILED BOXPLOTS FOR TASKS (ADDED)
# =======================================================
# Melt the dataframe for task-specific boxplots
melted_data = data.melt(
    id_vars=["TaskOrder"],
    value_vars=task_cols,
    var_name="Task",
    value_name="Time"
)

# Add TaskNum and CaseType classification
melted_data["TaskNum"] = (
    melted_data["Task"]
    .str.replace("Task", "", regex=False)
    .str.replace("Time", "", regex=False)
    .astype(int)
)

def classify_case(row):
    task_num = row["TaskNum"]
    order = row["TaskOrder"]
    if order == "taskOrder1":
        return "camel" if task_num % 2 == 1 else "kebab"
    else:
        return "kebab" if task_num % 2 == 1 else "camel"

melted_data["CaseType"] = melted_data.apply(classify_case, axis=1)
melted_data["TaskLabel"] = "T" + melted_data["TaskNum"].astype(str)
melted_data["TaskLabel"] = pd.Categorical(
    melted_data["TaskLabel"],
    categories=[f"T{i}" for i in range(1, 17)],
    ordered=True
)

global_y_min = melted_data["Time"].min()
global_y_max = melted_data["Time"].max()

# =======================================================
# Boxplots for camelCase and kebab-case tasks
# =======================================================
plt.figure(figsize=(12, 7))
palette = {
    "camel": "skyblue",
    "kebab": "lightgreen"
}
flierprops = {
    'marker': 'o',
    'markerfacecolor': 'red',
    'markersize': 5,
    'linestyle': 'none'
}

sns.boxplot(
    x="TaskLabel",
    y="Time",
    hue="CaseType",
    data=melted_data,
    palette=palette,
    flierprops=flierprops,
    showfliers=True
)

plt.title("Boxplots for camelCase and kebab-case by Task")
plt.xlabel("Tasks")
plt.ylabel("Time (seconds)")
plt.ylim(global_y_min, global_y_max)
plt.tight_layout()

# =======================================================
# Add custom legend
# =======================================================
outliers_line = Line2D([], [], color='red', marker='o', linestyle='None', markersize=5, label='Outliers')
handles, labels = plt.gca().get_legend_handles_labels()
label_map = {"camel": "camelCase", "kebab": "kebab-case"}
labels = [label_map.get(lbl, lbl) for lbl in labels]
handles.append(outliers_line)
labels.append("Outliers")

plt.legend(handles, labels, loc='upper right', frameon=True, title="Legend")
plt.savefig(os.path.join(output_dir, get_timestamped_filename("boxplots_camel_kebab_tasks")))
plt.close()


# =======================================================
# Total Time Boxplots
# =======================================================
def sum_case_times(row):
    if row["TaskOrder"] == "taskOrder1":
        camel_total = row[camel_t2_tasks].sum()
        kebab_total = row[camel_t1_tasks].sum()
    else:
        camel_total = row[camel_t1_tasks].sum()
        kebab_total = row[camel_t2_tasks].sum()
    return pd.Series({"CamelTotal": camel_total, "KebabTotal": kebab_total})

# Total Time Boxplots
# Calculate totals for camelCase and kebab-case tasks
totals_df = data.apply(sum_case_times, axis=1)

# Create a DataFrame for plotting total times
final_box_data = pd.DataFrame({
    "Type": ["Camel"] * len(totals_df) + ["Kebab"] * len(totals_df),
    "TotalTime": pd.concat([totals_df["CamelTotal"], totals_df["KebabTotal"]], ignore_index=True)
})

# Plot the total time boxplot
plt.figure(figsize=(8, 6))
sns.boxplot(
    x="Type",
    y="TotalTime",
    data=final_box_data,
    palette=["skyblue", "lightgreen"],
    flierprops={'marker': 'o', 'markerfacecolor': 'red', 'markersize': 5, 'linestyle': 'none'},
    showfliers=True
)

plt.title("Total Time - camelCase vs kebab-case")
plt.xlabel("Case Type")
plt.ylabel("Total Time (seconds)")
plt.tight_layout()

# Add custom legend for totals
outliers_line = Line2D([], [], color='red', marker='o', linestyle='None', markersize=5, label='Outliers')
camel_line = Line2D([], [], color='skyblue', marker='s', markersize=10, label='camelCase', linestyle='None')
kebab_line = Line2D([], [], color='lightgreen', marker='s', markersize=10, label='kebab-case', linestyle='None')

plt.legend(handles=[camel_line, kebab_line, outliers_line],
           loc='upper right', frameon=True, title="Legend")

plt.savefig(os.path.join(output_dir, get_timestamped_filename("boxplot_total_time_camel_kebab")))
plt.close()

print("Detailed boxplots saved as 'boxplots_camel_kebab_tasks' and 'boxplot_total_time_camel_kebab'.")
