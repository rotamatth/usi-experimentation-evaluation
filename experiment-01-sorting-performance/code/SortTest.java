import java.util.Arrays;
import java.util.Random;
import java.io.FileWriter;
import java.io.IOException;

public class SortTest {

    public static void main(String[] args) {
        int[] sizes = {100, 1000, 5000, 10000}; // Array sizes to test
        int repetitions = 20; // Number of times each test is repeated for averaging

        try (FileWriter writer = new FileWriter("RawDataCSV.txt", true)) {
            Random random = new Random();

            // Iterate over each sorting algorithm
            for (String algorithm : new String[]{"QuickSort", "SelectionSortGPT", "BubbleSortWhileNeeded", "BubbleSortUntilNoChange"}) {
                for (int size : sizes) {
                    // Generate various types of test arrays
                    Integer[] orderedPositive = generateOrderedArray(size, random.nextInt(1000), random.nextInt(5) + 1);
                    Integer[] unorderedPositive = generateRandomArray(size, 1, 10000);
                    Integer[] invertedPositive = generateInvertedArray(size, random.nextInt(1000), random.nextInt(5) + 1);

                    Integer[] smallNumbers = generateRandomArray(size, 1, 10);
                    Integer[] bigNumbers = generateRandomArray(size, 1000000, Integer.MAX_VALUE - 1000);

                    Double[] floatingOrdered = generateOrderedDoubleArray(size, -1000.0, 10.0);
                    Double[] floatingUnordered = generateRandomDoubleArray(size, -1000.0, 1000.0);
                    Double[] floatingInverted = generateInvertedDoubleArray(size, 1000.0, -10.0);

                    Double[] smallFloatingNumbers = generateRandomDoubleArray(size, 0.01, 1.0);
                    Double[] bigFloatingNumbers = generateRandomDoubleArray(size, 1e6, 1e7);

                    String[] stringOrdered = generateOrderedStringArray(size);
                    String[] stringUnordered = generateRandomStringArray(size, 10);

                    // Run tests on all input types with the current algorithm
                    testAllAlgorithms(writer, algorithm, orderedPositive, unorderedPositive, invertedPositive, smallNumbers, bigNumbers,
                            floatingOrdered, floatingUnordered, floatingInverted, smallFloatingNumbers, bigFloatingNumbers, stringOrdered, stringUnordered, repetitions);
                }
            }
        } catch (IOException e) {
            e.printStackTrace(); // Handle file I/O errors
        }
    }

    private static <T extends Comparable<T>> void testAllAlgorithms(FileWriter writer, String algorithm,
                                                                    Integer[] orderedPositive, Integer[] unorderedPositive, Integer[] invertedPositive,
                                                                    Integer[] smallNumbers, Integer[] bigNumbers,
                                                                    Double[] floatingOrdered, Double[] floatingUnordered, Double[] floatingInverted,
                                                                    Double[] smallFloatingNumbers, Double[] bigFloatingNumbers,
                                                                    String[] stringOrdered, String[] stringUnordered,
                                                                    int repetitions) throws IOException {

        // Integer tests
        testAlgorithm(writer, algorithm, "int", "Ordered Positive", orderedPositive, repetitions);
        testAlgorithm(writer, algorithm, "int", "Unordered Positive", unorderedPositive, repetitions);
        testAlgorithm(writer, algorithm, "int", "Inverted Positive", invertedPositive, repetitions);

        testAlgorithm(writer, algorithm, "int", "Small Numbers", smallNumbers, repetitions);
        testAlgorithm(writer, algorithm, "int", "Big Numbers", bigNumbers, repetitions);

        // Floating-point tests
        testAlgorithm(writer, algorithm, "double", "Ordered Floating Point", floatingOrdered, repetitions);
        testAlgorithm(writer, algorithm, "double", "Unordered Floating Point", floatingUnordered, repetitions);
        testAlgorithm(writer, algorithm, "double", "Inverted Floating Point", floatingInverted, repetitions);

        testAlgorithm(writer, algorithm, "double", "Small Floating Point Numbers", smallFloatingNumbers, repetitions);
        testAlgorithm(writer, algorithm, "double", "Big Floating Point Numbers", bigFloatingNumbers, repetitions);

        // String tests
        testAlgorithm(writer, algorithm, "string", "Ordered Strings", stringOrdered, repetitions);
        testAlgorithm(writer, algorithm, "string", "Unordered Strings", stringUnordered, repetitions);
    }

    private static <T extends Comparable<T>> void testAlgorithm(FileWriter writer, String algorithm, String type, String testName, T[] data, int repetitions) throws IOException {
        long totalDuration = 0;
        long totalMemoryUsed = 0;
        Runtime runtime = Runtime.getRuntime();
        Sorter<T> sorter;

        // Initialize the sorting algorithm based on the specified name
        switch (algorithm) {
            case "QuickSort":
                sorter = new QuickSortGPT<>();
                break;
            case "SelectionSortGPT":
                sorter = new SelectionSortGPT<>();
                break;
            case "BubbleSortWhileNeeded":
                sorter = new BubbleSortWhileNeeded<>();
                break;
            case "BubbleSortUntilNoChange":
                sorter = new BubbleSortUntilNoChange<>();
                break;
            default:
                throw new IllegalArgumentException("Unknown algorithm: " + algorithm);
        }

        // Warmup phase to stabilize performance (JVM optimization)
        for (int i = 0; i < 5; i++) { // Warmup iterations
            T[] dataCopy = Arrays.copyOf(data, data.length);
            sorter.sort(dataCopy); // Execute the sorting to warm up the JVM
        }

        // Main performance test
        for (int i = 0; i < repetitions; i++) {
            T[] dataCopy = Arrays.copyOf(data, data.length);

            runtime.gc(); // Run garbage collection to clear unused memory
            long beforeUsedMem = runtime.totalMemory() - runtime.freeMemory();

            long startTime = System.nanoTime();
            sorter.sort(dataCopy);
            long endTime = System.nanoTime();

            long afterUsedMem = runtime.totalMemory() - runtime.freeMemory();
            long memoryUsed = afterUsedMem - beforeUsedMem;

            totalDuration += (endTime - startTime);
            totalMemoryUsed += memoryUsed;
        }

        // Calculate and record average performance metrics
        double averageDurationInSeconds = (totalDuration / (double) repetitions) / 1_000_000_000.0;
        double averageMemoryUsedInMB = (totalMemoryUsed / (double) repetitions) / (1024 * 1024);

        writer.write(String.format("%s ; %s ; %s ; %d ; %.8f ; %.8f\n", algorithm, type, testName, data.length, averageDurationInSeconds, averageMemoryUsedInMB));
    }

    // Helper methods for generating test data

    // Generate an ordered integer array starting from `startValue`, incrementing by `step`
    private static Integer[] generateOrderedArray(int size, int startValue, int step) {
        Integer[] array = new Integer[size];
        for (int i = 0; i < size; i++) {
            array[i] = startValue + i * step;
        }
        return array;
    }

    // Generate a random integer array within a specified range
    private static Integer[] generateRandomArray(int size, int minValue, int maxValue) {
        Random random = new Random();
        Integer[] array = new Integer[size];
        for (int i = 0; i < size; i++) {
            array[i] = random.nextInt(maxValue - minValue + 1) + minValue;
        }
        return array;
    }

    // Generate an inverted integer array starting from `startValue`, decrementing by `step`
    private static Integer[] generateInvertedArray(int size, int startValue, int step) {
        Integer[] array = new Integer[size];
        for (int i = 0; i < size; i++) {
            array[i] = startValue - i * step;
        }
        return array;
    }

    // Generate an ordered double array starting from `startValue`, incrementing by `step`
    private static Double[] generateOrderedDoubleArray(int size, double startValue, double step) {
        Double[] array = new Double[size];
        for (int i = 0; i < size; i++) {
            array[i] = startValue + i * step;
        }
        return array;
    }

    // Generate a random double array within a specified range
    private static Double[] generateRandomDoubleArray(int size, double minValue, double maxValue) {
        Random random = new Random();
        Double[] array = new Double[size];
        for (int i = 0; i < size; i++) {
            array[i] = minValue + (maxValue - minValue) * random.nextDouble();
        }
        return array;
    }

    // Generate an inverted double array starting from `startValue`, decrementing by `step`
    private static Double[] generateInvertedDoubleArray(int size, double startValue, double step) {
        Double[] array = new Double[size];
        for (int i = 0; i < size; i++) {
            array[i] = startValue - i * step;
        }
        return array;
    }

    // Generate an ordered string array ("String0", "String1", ...)
    private static String[] generateOrderedStringArray(int size) {
        String[] array = new String[size];
        for (int i = 0; i < size; i++) {
            array[i] = "String" + i;
        }
        return array;
    }

    // Generate a random string array with strings of a specified length
    private static String[] generateRandomStringArray(int size, int length) {
        Random random = new Random();
        String[] array = new String[size];
        for (int i = 0; i < size; i++) {
            StringBuilder sb = new StringBuilder(length);
            for (int j = 0; j < length; j++) {
                sb.append((char) ('a' + random.nextInt(26)));
            }
            array[i] = sb.toString();
        }
        return array;
    }
}
