import java.io.*;
import java.util.*;
import java.util.stream.Collectors;

public class DataProcessor {

    public static void main(String[] args) {
        String inputFilePath = "RawDataCSV.txt"; // Input file with raw data
        String summaryFilePath = "RawDataQ1.txt"; // Output file for summarized data

        try {
            // Step 1: Read and Parse Data
            List<DataRecord> records = readData(inputFilePath);

            // Step 2: Group and Compute Descriptive Statistics
            Map<GroupKey, List<DataRecord>> groupedRecords = groupByAlgorithmAndSize(records);
            List<StatisticsSummary> summaries = computeStatistics(groupedRecords);

            // Step 3: Save Summaries to Text File
            saveStatisticsToText(summaries, summaryFilePath);

            System.out.println("Summary statistics saved to " + summaryFilePath);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    // Represents a single data entry with algorithm, input size, and execution time
    static class DataRecord {
        String algorithm;
        int inputSize;
        double executionTime;

        public DataRecord(String algorithm, int inputSize, double executionTime) {
            this.algorithm = algorithm;
            this.inputSize = inputSize;
            this.executionTime = executionTime;
        }
    }

    // Key to group data by algorithm type and input size
    static class GroupKey {
        String algorithm;
        int inputSize;

        public GroupKey(String algorithm, int inputSize) {
            this.algorithm = algorithm;
            this.inputSize = inputSize;
        }

        @Override
        public int hashCode() {
            return Objects.hash(algorithm, inputSize);
        }

        @Override
        public boolean equals(Object obj) {
            if (this == obj) return true;
            if (obj == null || getClass() != obj.getClass()) return false;
            GroupKey key = (GroupKey) obj;
            return inputSize == key.inputSize &&
                    Objects.equals(algorithm, key.algorithm);
        }
    }

    // Summary of statistics for each group of records
    static class StatisticsSummary {
        GroupKey groupKey;
        double min;
        double q1;
        double median;
        double q3;
        double max;

        public StatisticsSummary(GroupKey groupKey, double min, double q1, double median, double q3, double max) {
            this.groupKey = groupKey;
            this.min = min;
            this.q1 = q1;
            this.median = median;
            this.q3 = q3;
            this.max = max;
        }
    }

    // Step 1: Read data records from input file
    public static List<DataRecord> readData(String filePath) throws IOException {
        List<DataRecord> records = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            String line;
            while ((line = br.readLine()) != null) {
                String[] parts = line.split(" ; ");
                if (parts.length == 6) {
                    // Parse and create DataRecord objects from file data
                    records.add(new DataRecord(
                            parts[0], // Algorithm
                            Integer.parseInt(parts[3]), // Input Size
                            Double.parseDouble(parts[4]) // Execution Time
                    ));
                }
            }
        }
        return records;
    }

    // Step 2: Group records by algorithm and input size
    public static Map<GroupKey, List<DataRecord>> groupByAlgorithmAndSize(List<DataRecord> records) {
        return records.stream()
                .collect(Collectors.groupingBy(record -> new GroupKey(record.algorithm, record.inputSize)));
    }

    // Step 3: Compute descriptive statistics (min, q1, median, q3, max) for each group
    public static List<StatisticsSummary> computeStatistics(Map<GroupKey, List<DataRecord>> groupedRecords) {
        List<StatisticsSummary> summaries = new ArrayList<>();

        for (Map.Entry<GroupKey, List<DataRecord>> entry : groupedRecords.entrySet()) {
            GroupKey groupKey = entry.getKey();
            List<Double> executionTimes = entry.getValue().stream()
                    .map(record -> record.executionTime)
                    .sorted()
                    .collect(Collectors.toList());

            // Calculate required statistics from sorted execution times
            double min = executionTimes.get(0);
            double max = executionTimes.get(executionTimes.size() - 1);
            double q1 = computePercentile(executionTimes, 25);
            double median = computePercentile(executionTimes, 50);
            double q3 = computePercentile(executionTimes, 75);

            summaries.add(new StatisticsSummary(groupKey, min, q1, median, q3, max));
        }

        return summaries;
    }

    // Helper to compute specific percentile of sorted values list
    private static double computePercentile(List<Double> sortedValues, double percentile) {
        int index = (int) Math.ceil(percentile / 100.0 * sortedValues.size()) - 1;
        return sortedValues.get(Math.max(0, Math.min(index, sortedValues.size() - 1)));
    }

    // Step 4: Write computed statistics summaries to an output text file
    public static void saveStatisticsToText(List<StatisticsSummary> summaries, String filePath) throws IOException {
        // Sort summaries by input size and algorithm for organized output
        summaries.sort(Comparator.comparing((StatisticsSummary s) -> s.groupKey.inputSize)
                                 .thenComparing(s -> s.groupKey.algorithm));

        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath))) {
            bw.write("Algorithm | InputSize | Min | Q1 | Median | Q3 | Max\n");
            // Write each summary record in specified format
            for (StatisticsSummary summary : summaries) {
                bw.write(String.format("%s | %d | %.8f | %.8f | %.8f | %.8f | %.8f\n",
                        summary.groupKey.algorithm,
                        summary.groupKey.inputSize,
                        summary.min,
                        summary.q1,
                        summary.median,
                        summary.q3,
                        summary.max));
            }
        }
    }
}
